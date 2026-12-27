import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async findAll(query: {
    q?: string;
    section?: string;
    gender?: string;
    category?: string;
    maxPrice?: string;
    sort?: string;
  }) {
    const filter: Record<string, unknown> = {};

    if (query.section && query.section !== 'All') {
      filter.section = query.section.toLowerCase();
    }
    if (query.gender && query.gender !== 'All') {
      filter.gender = new RegExp(`^${query.gender}$`, 'i');
    }
    if (query.category && query.category !== 'All') {
      filter.category = new RegExp(`^${query.category}$`, 'i');
    }
    if (query.maxPrice) {
      filter.price = { $lte: Number(query.maxPrice) };
    }
    if (query.q) {
      const regex = new RegExp(query.q, 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { category: regex },
        { gender: regex },
        { section: regex },
        { fitNote: regex },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (query.sort === 'price_asc') sortObj = { price: 1 };
    else if (query.sort === 'price_desc') sortObj = { price: -1 };
    else if (query.sort === 'rating') sortObj = { rating: -1 };

    return this.productModel.find(filter).sort(sortObj).exec();
  }

  async findOne(id: string) {
    const product = await this.productModel.findOne({ id }).exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async create(payload: Partial<Product>) {
    const slug = (payload.name || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 24);
    const id =
      payload.id ||
      `${payload.section || 'shop'}-${slug}-${Date.now().toString(36)}`;
    const price = Number(payload.price) || 0;
    const mrp = Number(payload.mrp) || price;
    const discountPercent =
      mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

    const stock =
      payload.section === 'thrift'
        ? 1
        : Math.max(0, Number(payload.stock ?? 10));

    const created = new this.productModel({
      ...payload,
      id,
      price,
      mrp,
      discountPercent,
      stock,
      inStock: payload.inStock ?? stock > 0,
    });
    return created.save();
  }

  async update(id: string, payload: Partial<Product>) {
    const existing = await this.productModel.findOne({ id }).exec();
    if (!existing) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    const price =
      payload.price !== undefined ? Number(payload.price) : existing.price;
    const mrp = payload.mrp !== undefined ? Number(payload.mrp) : existing.mrp;
    const discountPercent =
      mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

    const stock =
      payload.stock !== undefined ? Math.max(0, Number(payload.stock)) : existing.stock;
    const inStock =
      payload.inStock !== undefined
        ? payload.inStock
        : payload.stock !== undefined
          ? stock > 0
          : existing.inStock;

    return this.productModel
      .findOneAndUpdate(
        { id },
        { ...payload, price, mrp, discountPercent, stock, inStock },
        { new: true },
      )
      .exec();
  }

  async remove(id: string) {
    const deleted = await this.productModel.findOneAndDelete({ id }).exec();
    if (!deleted) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return { deleted: true, id };
  }
}

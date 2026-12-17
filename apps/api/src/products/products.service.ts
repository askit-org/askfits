import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema.js';

const INITIAL_PRODUCTS: Partial<Product>[] = [
  {
    id: 'af-men-01',
    brand: 'AskFits Originals',
    name: 'Heavyweight Boxy Drop-Shoulder Tee',
    category: 'T-Shirts',
    gender: 'Men',
    price: 899,
    mrp: 1499,
    discountPercent: 40,
    rating: 4.5,
    ratingCount: 1240,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Charcoal', 'Off-White', 'Sage'],
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=700&q=80',
    ],
    description: '240 GSM combed cotton jersey with a relaxed boxy silhouette and ribbed crew neck.',
    tag: 'BESTSELLER',
    inStock: true,
  },
  {
    id: 'af-men-02',
    brand: 'AskFits Studio',
    name: 'Relaxed Pure Linen Resort Shirt',
    category: 'Shirts',
    gender: 'Men',
    price: 1699,
    mrp: 2999,
    discountPercent: 43,
    rating: 4.4,
    ratingCount: 642,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Sand', 'Ivory', 'Olive'],
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Breathable European-weave linen shirt tailored for effortless day-to-night styling.',
    tag: 'NEW SEASON',
    inStock: true,
  },
  {
    id: 'af-men-03',
    brand: 'AskFits Street',
    name: 'Utility Multi-Pocket Parachute Cargos',
    category: 'Trousers',
    gender: 'Men',
    price: 1899,
    mrp: 3299,
    discountPercent: 42,
    rating: 4.6,
    ratingCount: 890,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['Olive', 'Black', 'Stone'],
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Crisp cotton-nylon blend cargos with adjustable ankle toggles and articulated knees.',
    tag: 'TRENDING',
    inStock: true,
  },
  {
    id: 'af-men-04',
    brand: 'AskFits Denim',
    name: 'Vintage Wash Trucker Denim Jacket',
    category: 'Jackets',
    gender: 'Men',
    price: 2499,
    mrp: 4499,
    discountPercent: 44,
    rating: 4.7,
    ratingCount: 410,
    sizes: ['M', 'L', 'XL'],
    colors: ['Indigo', 'Washed Black'],
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=700&q=80',
    ],
    description: '13 oz rigid cotton denim with antique metal shanks and classic chest flap pockets.',
    inStock: true,
  },
  {
    id: 'af-women-01',
    brand: 'AskFits Atelier',
    name: 'Pleated Satin A-Line Midi Dress',
    category: 'Dresses',
    gender: 'Women',
    price: 2199,
    mrp: 3999,
    discountPercent: 45,
    rating: 4.6,
    ratingCount: 980,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Rosewood', 'Emerald', 'Champagne'],
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Fluid satin-finish midi dress with knife pleats and a cinched waist silhouette.',
    tag: 'BESTSELLER',
    inStock: true,
  },
  {
    id: 'af-women-02',
    brand: 'AskFits Ethnic',
    name: 'Chanderi Embroidered Kurta Set',
    category: 'Kurtas',
    gender: 'Women',
    price: 2399,
    mrp: 4799,
    discountPercent: 50,
    rating: 4.8,
    ratingCount: 1520,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Blush Pink', 'Mustard', 'Teal'],
    images: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Delicate zari yoke embroidery on soft Chanderi silk blend paired with straight pants.',
    tag: 'FESTIVE EDIT',
    inStock: true,
  },
  {
    id: 'af-women-03',
    brand: 'AskFits Studio',
    name: 'Tailored Double-Breasted Linen Blazer',
    category: 'Jackets',
    gender: 'Women',
    price: 2899,
    mrp: 4999,
    discountPercent: 42,
    rating: 4.5,
    ratingCount: 315,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Beige', 'Espresso', 'Black'],
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Structured shoulder blazer with tortoiseshell buttons and breathable viscose lining.',
    tag: 'STUDIO',
    inStock: true,
  },
  {
    id: 'af-women-04',
    brand: 'AskFits Denim',
    name: 'High-Rise Wide-Leg Vintage Jeans',
    category: 'Jeans',
    gender: 'Women',
    price: 1599,
    mrp: 2799,
    discountPercent: 43,
    rating: 4.4,
    ratingCount: 740,
    sizes: ['26', '28', '30', '32', '34'],
    colors: ['Ice Blue', 'Mid Indigo'],
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Flattering high-waisted wide-leg denim crafted with 2% comfort stretch.',
    inStock: true,
  },
  {
    id: 'af-uni-01',
    brand: 'AskFits Street',
    name: 'Fleece Oversized Graphic Hoodie',
    category: 'Hoodies',
    gender: 'Unisex',
    price: 1799,
    mrp: 2999,
    discountPercent: 40,
    rating: 4.7,
    ratingCount: 1105,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Ash Grey', 'Jet Black', 'Cobalt'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=700&q=80',
    ],
    description: '360 GSM brushed French terry hoodie with kangaroo pocket and tonal puff print.',
    tag: 'TRENDING',
    inStock: true,
  },
  {
    id: 'af-uni-02',
    brand: 'AskFits Active',
    name: 'Co-ord Ribbed Loungewear Set',
    category: 'Co-ords',
    gender: 'Women',
    price: 1499,
    mrp: 2499,
    discountPercent: 40,
    rating: 4.3,
    ratingCount: 420,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Mocha', 'Lilac', 'Black'],
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Ultra-soft modal-ribbed cropped tee and flared trouser matching co-ord set.',
    inStock: true,
  },
  {
    id: 'af-kids-01',
    brand: 'AskFits Junior',
    name: 'Organic Cotton Colorblock Sweatshirt',
    category: 'Hoodies',
    gender: 'Kids',
    price: 799,
    mrp: 1399,
    discountPercent: 43,
    rating: 4.6,
    ratingCount: 280,
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: ['Sky Blue', 'Coral'],
    images: [
      'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Gentle 100% organic cotton fleece sweatshirt built for all-day play.',
    tag: 'KIDS PICK',
    inStock: true,
  },
  {
    id: 'af-kids-02',
    brand: 'AskFits Junior',
    name: 'Denim Dungaree & Striped Tee Set',
    category: 'Co-ords',
    gender: 'Kids',
    price: 1199,
    mrp: 1999,
    discountPercent: 40,
    rating: 4.5,
    ratingCount: 195,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['Light Wash'],
    images: [
      'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=700&q=80',
    ],
    description: 'Soft washed denim overalls paired with a breathable cotton-jersey striped tee.',
    inStock: true,
  },
];

@Injectable()
export class ProductsService implements OnModuleInit {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async onModuleInit() {
    try {
      const count = await this.productModel.countDocuments();
      if (count === 0) {
        await this.productModel.insertMany(INITIAL_PRODUCTS);
        this.logger.log(`Seeded ${INITIAL_PRODUCTS.length} AskFits products`);
      }
    } catch (err) {
      this.logger.warn(
        `Skipping product seed (MongoDB unavailable): ${(err as Error).message}`,
      );
    }
  }

  async findAll(query: {
    q?: string;
    gender?: string;
    category?: string;
    maxPrice?: string;
    sort?: string;
  }) {
    const filter: Record<string, unknown> = {};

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
}

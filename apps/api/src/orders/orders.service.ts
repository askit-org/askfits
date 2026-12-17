import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './order.schema.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async create(payload: Partial<Order>) {
    const orderNumber = `AF-${Math.floor(100000 + Math.random() * 900000)}`;
    const created = new this.orderModel({
      ...payload,
      orderNumber,
      status: 'Pending',
    });
    return created.save();
  }

  async findAll(status?: string) {
    const filter: Record<string, unknown> = {};
    if (status && status !== 'All') {
      filter.status = status;
    }
    return this.orderModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async updateStatus(id: string, status: OrderStatus) {
    const updated = await this.orderModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return updated;
  }
}

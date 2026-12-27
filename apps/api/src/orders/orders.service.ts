import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../products/product.schema.js';
import { Order, OrderDocument, OrderItem, OrderStatus } from './order.schema.js';

export interface RazorpayVerifyPayload {
  orderPayload: Partial<Order>;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayWebhookEvent {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
      };
    };
  };
}

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  private async prepareOrderItemsAndPricing(payload: Partial<Order>) {
    if (!payload.items || payload.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    const verifiedItems: OrderItem[] = [];
    const itemsToDecrement: { id: string; qty: number }[] = [];

    let subtotalMrp = 0;
    let subtotalSelling = 0;

    for (const item of payload.items) {
      const product = await this.productModel.findOne({ id: item.productId }).exec();
      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }
      const availableStock = product.stock ?? (product.inStock ? 1 : 0);
      if (!product.inStock || availableStock <= 0) {
        throw new BadRequestException(`${product.name} is already sold out`);
      }
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      if (qty > availableStock) {
        throw new BadRequestException(
          `Only ${availableStock} left for ${product.name}`,
        );
      }
      if (product.section === 'thrift' && qty > 1) {
        throw new BadRequestException(
          `${product.name} is a 1-of-1 thrift item (max quantity 1)`,
        );
      }

      itemsToDecrement.push({ id: product.id, qty });

      subtotalMrp += product.mrp * qty;
      subtotalSelling += product.price * qty;

      verifiedItems.push({
        productId: product.id,
        brand: product.brand,
        name: product.name,
        image: product.images[0] || item.image || '',
        size: item.size,
        section: product.section,
        gender: product.gender,
        category: product.category,
        quantity: qty,
        price: product.price,
        mrp: product.mrp,
      });
    }

    const discountAmount = Math.max(0, subtotalMrp - subtotalSelling);
    const coupon = (payload.couponCode || '').trim().toUpperCase();
    let couponDiscount = 0;
    let validCoupon: string | undefined;

    if (coupon === 'ASKFITS10') {
      couponDiscount = Math.round(subtotalSelling * 0.1);
      validCoupon = coupon;
    } else if (coupon === 'FIRST20') {
      couponDiscount = Math.min(1000, Math.round(subtotalSelling * 0.2));
      validCoupon = coupon;
    }

    const afterCoupon = Math.max(0, subtotalSelling - couponDiscount);
    const deliveryFee = afterCoupon >= 999 ? 0 : 79;
    const totalAmount = afterCoupon + deliveryFee;

    return {
      verifiedItems,
      itemsToDecrement,
      subtotalMrp,
      discountAmount,
      couponDiscount,
      validCoupon,
      deliveryFee,
      totalAmount,
    };
  }

  private async decrementStock(items: { id: string; qty: number }[]) {
    for (const entry of items) {
      const updated = await this.productModel
        .findOneAndUpdate(
          { id: entry.id, inStock: true, stock: { $gte: entry.qty } },
          { $inc: { stock: -entry.qty } },
          { new: true },
        )
        .exec();

      if (!updated) {
        throw new BadRequestException(
          'One of the items in your bag just went out of stock',
        );
      }

      if (updated.stock <= 0 || updated.section === 'thrift') {
        await this.productModel
          .updateOne({ id: entry.id }, { $set: { inStock: false, stock: Math.max(0, updated.stock) } })
          .exec();
      }
    }
  }

  async create(payload: Partial<Order>, authenticatedEmail?: string) {
    const pricing = await this.prepareOrderItemsAndPricing(payload);
    await this.decrementStock(pricing.itemsToDecrement);

    const orderNumber = `AF-${Math.floor(100000 + Math.random() * 900000)}`;
    const customerEmail = (
      authenticatedEmail ||
      payload.customerEmail ||
      ''
    ).toLowerCase();

    const created = new this.orderModel({
      ...payload,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      customerEmail,
      items: pricing.verifiedItems,
      subtotalMrp: pricing.subtotalMrp,
      discountAmount: pricing.discountAmount,
      couponDiscount: pricing.couponDiscount,
      couponCode: pricing.validCoupon,
      deliveryFee: pricing.deliveryFee,
      totalAmount: pricing.totalAmount,
      orderNumber,
      status: 'Pending',
    });
    return created.save();
  }

  async createRazorpayOrder(
    payload: Partial<Order>,
    authenticatedEmail?: string,
  ) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new ServiceUnavailableException(
        'Razorpay is not configured on the server (missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)',
      );
    }

    const pricing = await this.prepareOrderItemsAndPricing(payload);
    const amountPaise = Math.round(pricing.totalAmount * 100);
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `af_${Date.now()}`,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new BadRequestException(`Razorpay order creation failed: ${errBody}`);
    }

    const rzpOrder = (await res.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    const orderNumber = `AF-${Math.floor(100000 + Math.random() * 900000)}`;
    const customerEmail = (
      authenticatedEmail ||
      payload.customerEmail ||
      ''
    ).toLowerCase();

    // Persist pending order so webhook can confirm it even if browser disconnects
    await this.orderModel.create({
      ...payload,
      paymentMethod: 'RAZORPAY',
      paymentStatus: 'Pending',
      razorpayOrderId: rzpOrder.id,
      customerEmail,
      items: pricing.verifiedItems,
      subtotalMrp: pricing.subtotalMrp,
      discountAmount: pricing.discountAmount,
      couponDiscount: pricing.couponDiscount,
      couponCode: pricing.validCoupon,
      deliveryFee: pricing.deliveryFee,
      totalAmount: pricing.totalAmount,
      orderNumber,
      status: 'Pending',
    });

    return {
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId,
    };
  }

  private async markRazorpayOrderPaid(
    razorpayOrderId: string,
    razorpayPaymentId?: string,
    fallbackOrderPayload?: Partial<Order>,
    authenticatedEmail?: string,
  ) {
    const existing = await this.orderModel
      .findOne({ razorpayOrderId })
      .exec();

    if (existing) {
      if (existing.paymentStatus === 'Paid') {
        return existing;
      }

      const itemsToDec = existing.items.map((i) => ({
        id: i.productId,
        qty: i.quantity,
      }));
      await this.decrementStock(itemsToDec);

      existing.paymentStatus = 'Paid';
      existing.status = 'Confirmed';
      if (razorpayPaymentId) {
        existing.razorpayPaymentId = razorpayPaymentId;
      }
      return existing.save();
    }

    if (!fallbackOrderPayload) {
      this.logger.warn(
        `Webhook received for unknown razorpayOrderId=${razorpayOrderId}`,
      );
      return null;
    }

    const pricing = await this.prepareOrderItemsAndPricing(fallbackOrderPayload);
    await this.decrementStock(pricing.itemsToDecrement);

    const orderNumber = `AF-${Math.floor(100000 + Math.random() * 900000)}`;
    const customerEmail = (
      authenticatedEmail ||
      fallbackOrderPayload.customerEmail ||
      ''
    ).toLowerCase();

    const created = new this.orderModel({
      ...fallbackOrderPayload,
      paymentMethod: 'RAZORPAY',
      paymentStatus: 'Paid',
      razorpayOrderId,
      razorpayPaymentId,
      customerEmail,
      items: pricing.verifiedItems,
      subtotalMrp: pricing.subtotalMrp,
      discountAmount: pricing.discountAmount,
      couponDiscount: pricing.couponDiscount,
      couponCode: pricing.validCoupon,
      deliveryFee: pricing.deliveryFee,
      totalAmount: pricing.totalAmount,
      orderNumber,
      status: 'Confirmed',
    });
    return created.save();
  }

  async verifyRazorpayAndCreateOrder(
    body: RazorpayVerifyPayload,
    authenticatedEmail?: string,
  ) {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      throw new ServiceUnavailableException(
        'Razorpay is not configured on the server',
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderPayload } =
      body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new BadRequestException('Missing Razorpay payment verification fields');
    }

    const expected = createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new BadRequestException('Invalid Razorpay payment signature');
    }

    return this.markRazorpayOrderPaid(
      razorpay_order_id,
      razorpay_payment_id,
      orderPayload,
      authenticatedEmail,
    );
  }

  async handleRazorpayWebhook(rawBody: Buffer | undefined, signature: string) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new ServiceUnavailableException(
        'RAZORPAY_WEBHOOK_SECRET is not configured on the server',
      );
    }
    if (!rawBody || !signature) {
      throw new UnauthorizedException('Missing webhook body or signature');
    }

    const expected = createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Invalid Razorpay webhook signature');
    }

    const event = JSON.parse(rawBody.toString('utf8')) as RazorpayWebhookEvent;
    const paymentEntity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;
    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id;

    this.logger.log(
      `Received Razorpay webhook event=${event.event} orderId=${razorpayOrderId || 'n/a'}`,
    );

    if (
      (event.event === 'payment.captured' || event.event === 'order.paid') &&
      razorpayOrderId
    ) {
      await this.markRazorpayOrderPaid(razorpayOrderId, razorpayPaymentId);
    } else if (event.event === 'payment.failed' && razorpayOrderId) {
      await this.orderModel
        .findOneAndUpdate(
          { razorpayOrderId, paymentStatus: { $ne: 'Paid' } },
          { $set: { paymentStatus: 'Failed' } },
        )
        .exec();
    }

    return { received: true };
  }

  async findAll(status?: string) {
    const filter: Record<string, unknown> = {};
    if (status && status !== 'All') {
      filter.status = status;
    }
    return this.orderModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findByCustomerEmail(email: string) {
    return this.orderModel
      .find({ customerEmail: email.toLowerCase() })
      .sort({ createdAt: -1 })
      .exec();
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

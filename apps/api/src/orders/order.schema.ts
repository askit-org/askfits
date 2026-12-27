import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

@Schema({ _id: false })
export class OrderItem {
  @Prop({ required: true })
  productId: string;

  @Prop({ required: true })
  brand: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  image: string;

  @Prop({ required: true })
  size: string;

  @Prop({ default: 'shop' })
  section: string;

  @Prop({ default: '' })
  gender: string;

  @Prop({ default: '' })
  category: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  mrp: number;
}

@Schema({ _id: false })
export class ShippingAddress {
  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  street: string;

  @Prop({ required: true })
  city: string;

  @Prop({ default: '' })
  state: string;

  @Prop({ required: true })
  pincode: string;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ required: true })
  customerName: string;

  @Prop({ required: true })
  customerEmail: string;

  @Prop({ required: true })
  customerPhone: string;

  @Prop({ type: ShippingAddress, required: true })
  shippingAddress: ShippingAddress;

  @Prop({ type: [OrderItem], required: true })
  items: OrderItem[];

  @Prop({ required: true })
  subtotalMrp: number;

  @Prop({ required: true })
  discountAmount: number;

  @Prop({ default: 0 })
  couponDiscount: number;

  @Prop()
  couponCode?: string;

  @Prop({ default: 0 })
  deliveryFee: number;

  @Prop({ required: true })
  totalAmount: number;

  @Prop({ enum: ['COD', 'RAZORPAY', 'UPI', 'CARD'], default: 'COD' })
  paymentMethod: string;

  @Prop({ enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' })
  paymentStatus: string;

  @Prop()
  razorpayOrderId?: string;

  @Prop()
  razorpayPaymentId?: string;

  @Prop({
    enum: ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending',
  })
  status: OrderStatus;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

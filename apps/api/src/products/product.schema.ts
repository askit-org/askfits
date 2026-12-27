import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true })
  brand: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['Jeans', 'Shirts', 'T-Shirts', 'Jackets'] })
  category: string;

  @Prop({ required: true, enum: ['Men', 'Women'] })
  gender: string;

  @Prop({ required: true, enum: ['thrift', 'shop'], default: 'shop' })
  section: string;

  @Prop()
  condition?: string;

  @Prop()
  fitNote?: string;

  @Prop()
  sizeChart?: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  mrp: number;

  @Prop({ required: true })
  discountPercent: number;

  @Prop({ default: 4.5 })
  rating: number;

  @Prop({ default: 100 })
  ratingCount: number;

  @Prop({ type: [String], default: ['S', 'M', 'L', 'XL'] })
  sizes: string[];

  @Prop({ type: [String], default: [] })
  colors: string[];

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: '' })
  description: string;

  @Prop()
  tag?: string;

  @Prop({ default: 1 })
  stock: number;

  @Prop({ default: true })
  inStock: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

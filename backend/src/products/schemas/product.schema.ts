import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProductDocument = Document & Product;

@Schema({ _id: false })
export class ProductSpecification {
  @Prop({ required: true })
  label: string;

  @Prop({ required: true })
  value: string;
}

const ProductSpecificationSchema = SchemaFactory.createForClass(ProductSpecification);

@Schema({ _id: false })
export class ProductVariant {
  @Prop({ required: true })
  size: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true, min: 0, default: 0 })
  stock: number;
}

const ProductVariantSchema = SchemaFactory.createForClass(ProductVariant);

@Schema({ timestamps: true })
export class Product {
  _id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ min: 0 })
  discountPrice?: number;

  @Prop({ required: true, unique: true })
  sku: string;

  @Prop({ index: true })
  styleCode?: string;

  @Prop({ index: true })
  colorFamily?: string;

  @Prop()
  dimension?: string;

  @Prop({ type: Types.ObjectId, ref: 'Division', required: true })
  division: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Department', index: true })
  department?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Brand', index: true })
  brand?: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ required: true, min: 0, default: 0 })
  stock: number;

  @Prop({ type: [ProductVariantSchema], default: [] })
  variants: ProductVariant[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [ProductSpecificationSchema], default: [] })
  specifications: ProductSpecification[];

  @Prop({ default: 0 })
  ratingsAverage: number;

  @Prop({ default: 0 })
  numReviews: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ name: 'text', description: 'text' });

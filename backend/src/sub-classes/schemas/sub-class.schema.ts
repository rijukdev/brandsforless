import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SubClassDocument = Document & SubClass;

@Schema({ timestamps: true })
export class SubClass {
  _id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop()
  image?: string;

  // Which Class department(s) this sub class shows up under (e.g. Shoes
  // belongs under both Men and Women). Multi-select, many-to-many.
  @Prop({ type: [Types.ObjectId], ref: 'Class', default: [], index: true })
  classes: Types.ObjectId[];

  // Optional parent SubClass, for deeper nesting (e.g. Casual Shoes under Shoes).
  @Prop({ type: Types.ObjectId, ref: 'SubClass', default: null, index: true })
  parent?: Types.ObjectId | null;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const SubClassSchema = SchemaFactory.createForClass(SubClass);

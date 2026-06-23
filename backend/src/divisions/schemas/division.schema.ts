import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DivisionDocument = Document & Division;

@Schema({ timestamps: true })
export class Division {
  _id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop()
  image?: string;

  // Which Class department(s) this division shows up under (e.g. Shoes
  // belongs under both Men and Women). Multi-select, many-to-many.
  @Prop({ type: [Types.ObjectId], ref: 'Class', default: [], index: true })
  classes: Types.ObjectId[];

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const DivisionSchema = SchemaFactory.createForClass(Division);

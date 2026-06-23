import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DepartmentDocument = Document & Department;

@Schema({ timestamps: true })
export class Department {
  _id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  // A department groups multiple divisions together (many-to-many).
  @Prop({ type: [Types.ObjectId], ref: 'Division', default: [], index: true })
  divisions: Types.ObjectId[];

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const DepartmentSchema = SchemaFactory.createForClass(Department);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

export type ExpenseDocument = Expense & Document;

export enum ExpenseCategory {
  SEEDS = 'seeds',
  FERTILIZERS = 'fertilizers',
  EQUIPMENT = 'equipment',
  LABOR = 'labor',
  TRANSPORTATION = 'transportation',
  OTHER = 'other',
}

@Schema({ timestamps: true })
export class Expense {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  farmer: User;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  description: string;

  @Prop({ enum: ExpenseCategory, required: true })
  category: ExpenseCategory;

  @Prop({ required: true })
  date: Date;

  @Prop()
  receiptImage?: string;
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

export type QueryDocument = Query & Document;

export enum QueryCategory {
  SOIL = 'soil',
  CROPS = 'crops',
  WEATHER = 'weather',
  GOVERNMENT_SCHEMES = 'government_schemes',
  EQUIPMENT = 'equipment',
  OTHER = 'other',
}

export enum QueryStatus {
  PENDING = 'pending',
  ANSWERED = 'answered',
  RESOLVED = 'resolved',
}

@Schema({ timestamps: true })
export class Query {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  farmer: User;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ enum: QueryCategory, required: true })
  category: QueryCategory;

  @Prop({ required: true })
  district: string;

  @Prop({ enum: QueryStatus, default: QueryStatus.PENDING })
  status: QueryStatus;

  @Prop()
  answer?: string;

  @Prop()
  answeredBy?: string;

  @Prop()
  answeredAt?: Date;
}

export const QuerySchema = SchemaFactory.createForClass(Query);

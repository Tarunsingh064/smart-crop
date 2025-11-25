import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { ForumPost } from './forum-post.schema';

export type ForumCommentDocument = ForumComment & Document;

@Schema({ timestamps: true })
export class ForumComment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: User;

  @Prop({ type: Types.ObjectId, ref: 'ForumPost', required: true })
  post: ForumPost;

  @Prop({ required: true })
  content: string;
}

export const ForumCommentSchema = SchemaFactory.createForClass(ForumComment);

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ForumService } from './forum.service';
import { ForumController } from './forum.controller';
import { ForumPost, ForumPostSchema } from '../schemas/forum-post.schema';
import {
  ForumComment,
  ForumCommentSchema,
} from '../schemas/forum-comment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ForumPost.name, schema: ForumPostSchema },
      { name: ForumComment.name, schema: ForumCommentSchema },
    ]),
  ],
  providers: [ForumService],
  controllers: [ForumController],
})
export class ForumModule {}

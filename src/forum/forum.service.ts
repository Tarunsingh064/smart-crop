import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ForumPost, ForumPostDocument } from '../schemas/forum-post.schema';
import {
  ForumComment,
  ForumCommentDocument,
} from '../schemas/forum-comment.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class ForumService {
  constructor(
    @InjectModel(ForumPost.name) private postModel: Model<ForumPostDocument>,
    @InjectModel(ForumComment.name)
    private commentModel: Model<ForumCommentDocument>,
  ) {}

  async createPost(createPostDto: CreatePostDto, authorId: string) {
    const post = new this.postModel({
      ...createPostDto,
      author: new Types.ObjectId(authorId),
    });
    return post.save();
  }

  async findAllPosts(district?: string, page = 1, limit = 10) {
    const query = district ? { district } : {};
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.postModel
        .find(query)
        .populate('author', 'name district')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.postModel.countDocuments(query),
    ]);

    return {
      posts,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findPostById(id: string) {
    return this.postModel
      .findByIdAndUpdate(id, { $inc: { viewCount: 1 } }, { new: true })
      .populate('author', 'name district')
      .exec();
  }

  async createComment(createCommentDto: CreateCommentDto, authorId: string) {
    const comment = new this.commentModel({
      ...createCommentDto,
      author: new Types.ObjectId(authorId),
    });
    return comment.save();
  }

  async findCommentsByPost(postId: string) {
    return this.commentModel
      .find({ post: new Types.ObjectId(postId) })
      .populate('author', 'name district')
      .sort({ createdAt: 1 })
      .exec();
  }

  async likePost(postId: string, userId: string) {
    return this.postModel.findByIdAndUpdate(
      postId,
      { $addToSet: { likes: new Types.ObjectId(userId) } },
      { new: true },
    );
  }
}

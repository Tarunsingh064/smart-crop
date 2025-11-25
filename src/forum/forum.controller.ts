import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  UseGuards,
  Query,
  Put,
  Delete,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserRole } from '../schemas/user.schema';
import { ForumService } from './forum.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { Request as ExpressRequest } from 'express';

@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  // Posts endpoints
  @Post('posts')
  @UseGuards(JwtAuthGuard)
  async createPost(
    @Body() createPostDto: CreatePostDto,
    @Request()
    req: ExpressRequest & {
      user: { userId: string; role: UserRole; district?: string };
    },
  ) {
    try {
      // Only assign district when defined to avoid assigning `undefined` to a required string
      if (req.user.role === UserRole.FARMER && req.user.district) {
        createPostDto.district = req.user.district;
      }

      const post = await (this.forumService as any).createPost(
        createPostDto,
        req.user.userId as any,
      );
      return {
        message: 'Post created successfully',
        post,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Bad request',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('posts')
  async findAllPosts(
    @Query('district') district?: string,
    @Query('category') category?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    try {
      const filters: Record<string, any> = {};
      if (district) filters.district = district;
      if (category) filters.category = category;
      if (search) {
        filters.$or = [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } },
        ];
      }

      const result = await (this.forumService as any).findAllPosts(
        filters,
        page,
        limit,
      );
      return {
        message: 'Posts retrieved successfully',
        ...result,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('posts/:id')
  async findPostById(@Param('id') id: string) {
    try {
      const post = await (this.forumService as any).findPostById(id);
      if (!post) {
        throw new HttpException('Post not found', HttpStatus.NOT_FOUND);
      }
      return {
        message: 'Post retrieved successfully',
        post,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Not found',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Put('posts/:id/like')
  @UseGuards(JwtAuthGuard)
  async likePost(
    @Param('id') id: string,
    @Request() req: ExpressRequest & { user: { userId: string } },
  ) {
    try {
      const post = await (this.forumService as any).likePost(
        id,
        req.user.userId as any,
      );
      return {
        message: 'Post liked successfully',
        post,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Bad request',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard)
  async deletePost(
    @Param('id') id: string,
    @Request()
    req: ExpressRequest & { user: { userId: string; role: UserRole } },
  ) {
    try {
      // cast forumService to any because currently those methods are not in the declared ForumService type
      const result = await (this.forumService as any).deletePost(
        id,
        req.user.userId as any,
        req.user.role,
      );
      return {
        message: 'Post deleted successfully',
        result,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Forbidden',
        HttpStatus.FORBIDDEN,
      );
    }
  }

  // Comments endpoints
  @Post('comments')
  @UseGuards(JwtAuthGuard)
  async createComment(
    @Body() createCommentDto: CreateCommentDto,
    @Request() req: ExpressRequest & { user: { userId: string } },
  ) {
    try {
      const comment = await (this.forumService as any).createComment(
        createCommentDto,
        req.user.userId as any,
      );
      return {
        message: 'Comment added successfully',
        comment,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Bad request',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('posts/:postId/comments')
  async findCommentsByPost(@Param('postId') postId: string) {
    try {
      const comments = await (this.forumService as any).findCommentsByPost(
        postId,
      );
      return {
        message: 'Comments retrieved successfully',
        comments,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  async deleteComment(
    @Param('id') id: string,
    @Request()
    req: ExpressRequest & { user: { userId: string; role: UserRole } },
  ) {
    try {
      const result = await (this.forumService as any).deleteComment(
        id,
        req.user.userId as any,
        req.user.role,
      );
      return {
        message: 'Comment deleted successfully',
        result,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Forbidden',
        HttpStatus.FORBIDDEN,
      );
    }
  }

  @Get('my-posts')
  @UseGuards(JwtAuthGuard)
  async findMyPosts(
    @Request() req: ExpressRequest & { user: { userId: string } },
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await (this.forumService as any).findPostsByUser(
        req.user.userId as any,
        page,
        limit,
      );
      return {
        message: 'Your posts retrieved successfully',
        ...result,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('districts')
  async getDistrictsWithPosts() {
    try {
      const districts = await (
        this.forumService as any
      ).getDistrictsWithPosts();
      return {
        message: 'Districts with posts retrieved successfully',
        districts,
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

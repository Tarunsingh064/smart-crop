import {
  Controller,
  Get,
  UseGuards,
  Delete,
  Param,
  Query,
  Put,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../schemas/user.schema';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  async getDashboardStats() {
    try {
      const stats = await this.adminService.getDashboardStats();
      return {
        message: 'Dashboard statistics retrieved successfully',
        stats,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('platform-stats')
  async getPlatformStats() {
    try {
      const stats = await this.adminService.getPlatformStats();
      return {
        message: 'Platform statistics retrieved successfully',
        stats,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('users')
  async getAllUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.adminService.getAllUsers(page, limit);
      return {
        message: 'Users retrieved successfully',
        ...result,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('queries')
  async getAllQueries(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.adminService.getAllQueries(page, limit);
      return {
        message: 'Queries retrieved successfully',
        ...result,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('posts')
  async getAllPosts(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.adminService.getAllPosts(page, limit);
      return {
        message: 'Posts retrieved successfully',
        ...result,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('expenses')
  async getAllExpenses(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.adminService.getAllExpenses(page, limit);
      return {
        message: 'Expenses retrieved successfully',
        ...result,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put('users/:id/toggle-status')
  async toggleUserStatus(@Param('id') id: string) {
    try {
      const user = await this.adminService.toggleUserStatus(id);
      return {
        message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
        user,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    try {
      const user = await this.adminService.deleteUser(id);
      return {
        message: 'User deleted successfully',
        user,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('posts/:id')
  async deletePost(@Param('id') id: string) {
    try {
      // Implementation for post deletion - using forum service
      // For now, return a placeholder response
      return {
        message: 'Post deletion endpoint - implement with forum service',
        id,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('queries/:id')
  async deleteQuery(@Param('id') id: string) {
    try {
      // Implementation for query deletion - using queries service
      // For now, return a placeholder response
      return {
        message: 'Query deletion endpoint - implement with queries service',
        id,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { Query, QueryDocument, QueryStatus } from '../schemas/query.schema';
import { ForumPost, ForumPostDocument } from '../schemas/forum-post.schema';
import { Expense, ExpenseDocument } from '../schemas/expense.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Query.name) private queryModel: Model<QueryDocument>,
    @InjectModel(ForumPost.name) private postModel: Model<ForumPostDocument>,
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
  ) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalFarmers,
      totalAdmins,
      totalQueries,
      totalPosts,
      totalExpenses,
      queryStats,
      recentUsers,
      recentQueries,
    ] = await Promise.all([
      this.userModel.countDocuments(),
      this.userModel.countDocuments({ role: UserRole.FARMER }),
      this.userModel.countDocuments({ role: UserRole.ADMIN }),
      this.queryModel.countDocuments(),
      this.postModel.countDocuments(),
      this.expenseModel.countDocuments(),
      this.queryModel.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      this.userModel
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('-password'),
      this.queryModel
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('farmer', 'name district'),
    ]);

    const statusCounts = {
      [QueryStatus.PENDING]: 0,
      [QueryStatus.ANSWERED]: 0,
      [QueryStatus.RESOLVED]: 0,
    };

    queryStats.forEach((stat) => {
      statusCounts[stat._id] = stat.count;
    });

    return {
      users: {
        total: totalUsers,
        farmers: totalFarmers,
        admins: totalAdmins,
      },
      content: {
        queries: totalQueries,
        posts: totalPosts,
        expenses: totalExpenses,
      },
      queryStats: statusCounts,
      recent: {
        users: recentUsers,
        queries: recentQueries,
      },
    };
  }

  async getAllUsers(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.userModel
        .find()
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.userModel.countDocuments(),
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllQueries(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [queries, total] = await Promise.all([
      this.queryModel
        .find()
        .populate('farmer', 'name email district')
        .populate('answeredBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.queryModel.countDocuments(),
    ]);

    return {
      queries,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllPosts(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.postModel
        .find()
        .populate('author', 'name district')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.postModel.countDocuments(),
    ]);

    return {
      posts,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllExpenses(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [expenses, total] = await Promise.all([
      this.expenseModel
        .find()
        .populate('farmer', 'name district')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.expenseModel.countDocuments(),
    ]);

    return {
      expenses,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async toggleUserStatus(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isActive = !user.isActive;
    return user.save();
  }

  async deleteUser(userId: string) {
    // Delete user and all their associated data
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete all associated data
    await Promise.all([
      this.queryModel.deleteMany({ farmer: userId }),
      this.postModel.deleteMany({ author: userId }),
      this.expenseModel.deleteMany({ farmer: userId }),
    ]);

    // Delete the user
    return await this.userModel.findByIdAndDelete(userId);
  }

  async deletePost(postId: string) {
    const post = await this.postModel.findById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Delete associated comments first
    // Note: You might need to import and inject the comment model
    // await this.commentModel.deleteMany({ post: postId });

    return await this.postModel.findByIdAndDelete(postId);
  }

  async deleteQuery(queryId: string) {
    const query = await this.queryModel.findById(queryId);
    if (!query) {
      throw new NotFoundException('Query not found');
    }

    return await this.queryModel.findByIdAndDelete(queryId);
  }

  async getPlatformStats() {
    const [
      totalUsers,
      totalQueries,
      totalPosts,
      totalExpenses,
      userGrowth,
      queryGrowth,
    ] = await Promise.all([
      this.userModel.countDocuments(),
      this.queryModel.countDocuments(),
      this.postModel.countDocuments(),
      this.expenseModel.countDocuments(),
      this.getUserGrowth(),
      this.getQueryGrowth(),
    ]);

    return {
      totalUsers,
      totalQueries,
      totalPosts,
      totalExpenses,
      userGrowth,
      queryGrowth,
    };
  }

  private async getUserGrowth() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const previousUsers = await this.userModel.countDocuments({
      createdAt: { $lt: thirtyDaysAgo },
    });

    const currentUsers = await this.userModel.countDocuments();

    return {
      previous: previousUsers,
      current: currentUsers,
      growth: currentUsers - previousUsers,
      growthPercentage:
        previousUsers > 0
          ? ((currentUsers - previousUsers) / previousUsers) * 100
          : 100,
    };
  }

  private async getQueryGrowth() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const previousQueries = await this.queryModel.countDocuments({
      createdAt: { $lt: thirtyDaysAgo },
    });

    const currentQueries = await this.queryModel.countDocuments();

    return {
      previous: previousQueries,
      current: currentQueries,
      growth: currentQueries - previousQueries,
      growthPercentage:
        previousQueries > 0
          ? ((currentQueries - previousQueries) / previousQueries) * 100
          : 100,
    };
  }
}

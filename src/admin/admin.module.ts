import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User, UserSchema } from '../schemas/user.schema';
import { Query, QuerySchema } from '../schemas/query.schema';
import { ForumPost, ForumPostSchema } from '../schemas/forum-post.schema';
import { Expense, ExpenseSchema } from '../schemas/expense.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Query.name, schema: QuerySchema },
      { name: ForumPost.name, schema: ForumPostSchema },
      { name: Expense.name, schema: ExpenseSchema },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

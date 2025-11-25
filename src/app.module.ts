import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ExpensesModule } from './expenses/expenses.module';
import { ForumModule } from './forum/forum.module';
import { QueriesModule } from './queries/queries.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://localhost:27017/farmer-portal',
    ),
    AuthModule,
    ExpensesModule,
    ForumModule,
    QueriesModule,
    AdminModule,
  ],
})
export class AppModule {}

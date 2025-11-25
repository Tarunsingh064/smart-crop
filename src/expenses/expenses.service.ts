import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Expense, ExpenseDocument } from '../schemas/expense.schema';
import { CreateExpenseDto } from './dto/create-expense.dto';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
  ) {}

  async create(createExpenseDto: CreateExpenseDto, farmerId: string) {
    const expense = new this.expenseModel({
      ...createExpenseDto,
      farmer: new Types.ObjectId(farmerId),
    });
    return expense.save();
  }

  async findAllByFarmer(farmerId: string, filters?: any) {
    const query: any = { farmer: new Types.ObjectId(farmerId) };

    if (filters.category) {
      query.category = filters.category;
    }
    if (filters.startDate && filters.endDate) {
      query.date = {
        $gte: new Date(filters.startDate),
        $lte: new Date(filters.endDate),
      };
    }

    return this.expenseModel.find(query).sort({ date: -1 }).exec();
  }

  async getExpenseSummary(farmerId: string) {
    const result = await this.expenseModel.aggregate([
      {
        $match: { farmer: new Types.ObjectId(farmerId) },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);
    return result;
  }
}

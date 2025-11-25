import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Query, QueryDocument } from '../schemas/query.schema';
import { CreateQueryDto } from './dto/create-query.dto';

@Injectable()
export class QueriesService {
  constructor(
    @InjectModel(Query.name) private queryModel: Model<QueryDocument>,
  ) {}

  async create(createQueryDto: CreateQueryDto, userId: string) {
    const query = new this.queryModel({
      ...createQueryDto,
      createdBy: userId,
    });
    return query.save();
  }

  async findAllByFarmer(userId: string) {
    return this.queryModel.find({ createdBy: userId }).exec();
  }

  async findByDistrict(district: string, category?: string) {
    const filters: any = { district };
    if (category) filters.category = category;
    return this.queryModel.find(filters).exec();
  }

  async getAllQueries() {
    return this.queryModel.find().exec();
  }

  async answerQuery(id: string, answer: string, answeredBy: string) {
    return this.queryModel
      .findByIdAndUpdate(
        id,
        { answer, answeredBy, answeredAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async getQueryStats() {
    return this.queryModel.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          answered: {
            $sum: { $cond: [{ $ne: ['$answer', null] }, 1, 0] },
          },
        },
      },
    ]);
  }

  async deleteQuery(id: string) {
    return this.queryModel.findByIdAndDelete(id).exec();
  }
}

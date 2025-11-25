import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QueriesService } from './queries.service';
import { QueriesController } from './queries.controller';
import { Query, QuerySchema } from '../schemas/query.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Query.name, schema: QuerySchema }]),
  ],
  providers: [QueriesService],
  controllers: [QueriesController],
})
export class QueriesModule {}

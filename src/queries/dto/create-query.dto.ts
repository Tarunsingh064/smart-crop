import { IsString, IsEnum } from 'class-validator';
import { QueryCategory } from '../../schemas/query.schema';

export class CreateQueryDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(QueryCategory)
  category: QueryCategory;

  @IsString()
  district: string;
}

import { IsString, IsMongoId } from 'class-validator';

export class CreateCommentDto {
  @IsMongoId()
  post: string;

  @IsString()
  content: string;
}

import { IsString } from 'class-validator';

export class AnswerQueryDto {
  @IsString()
  answer: string;

  @IsString()
  answeredBy: string;
}

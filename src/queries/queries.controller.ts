import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  UseGuards,
  Query,
  Put,
  Delete,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../schemas/user.schema';
import { QueriesService } from './queries.service';
import { CreateQueryDto } from './dto/create-query.dto';
import { AnswerQueryDto } from './dto/answer-query.dto';

@Controller('queries')
export class QueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  // Farmer endpoints
  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createQueryDto: CreateQueryDto,
    @Request() req: ExpressRequest & { user: { userId: string } },
  ) {
    return this.queriesService.create(createQueryDto, req.user.userId);
  }

  @Get('my-queries')
  @UseGuards(JwtAuthGuard)
  async findMyQueries(
    @Request() req: ExpressRequest & { user: { userId: string } },
  ) {
    return this.queriesService.findAllByFarmer(req.user.userId);
  }

  @Get('district')
  async findByDistrict(
    @Query('district') district: string,
    @Query('category') category?: string,
  ) {
    return this.queriesService.findByDistrict(district, category);
  }

  // Admin endpoints
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async findAllQueries() {
    return this.queriesService.getAllQueries();
  }

  @Put(':id/answer')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async answerQuery(
    @Param('id') id: string,
    @Body() answerQueryDto: AnswerQueryDto,
  ) {
    return this.queriesService.answerQuery(
      id,
      answerQueryDto.answer,
      answerQueryDto.answeredBy,
    );
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async getQueryStats() {
    return this.queriesService.getQueryStats();
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteQuery(@Param('id') id: string) {
    return this.queriesService.deleteQuery(id);
  }
}

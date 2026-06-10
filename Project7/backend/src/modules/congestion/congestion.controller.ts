import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { CongestionService } from './congestion.service';
import { CongestionRecord } from '../../database/entities/congestion-record.entity';

@Controller('api/congestion')
export class CongestionController {
  constructor(private readonly congestionService: CongestionService) {}

  @Get()
  findAll(@Query('limit') limit: number): Promise<CongestionRecord[]> {
    return this.congestionService.findAll(limit || 100);
  }

  @Get('latest')
  getLatest(): Promise<CongestionRecord> {
    return this.congestionService.getLatest();
  }

  @Get('history')
  getHistory(@Query('hours') hours: number): Promise<any> {
    return this.congestionService.getHistory(hours || 24);
  }

  @Get('predictions')
  getPredictions(): Promise<any> {
    return this.congestionService.getPredictions();
  }

  @Post()
  create(@Body() data: Partial<CongestionRecord>): Promise<CongestionRecord> {
    return this.congestionService.create(data);
  }
}

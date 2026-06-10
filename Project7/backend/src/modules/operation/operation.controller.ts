import { Controller, Get, Post, Put, Delete, Param, Body, Query, HttpException, HttpStatus } from '@nestjs/common';
import { OperationService } from './operation.service';
import { Operation, OperationStatus } from '../../database/entities/operation.entity';

@Controller('api/operations')
export class OperationController {
  constructor(private readonly operationService: OperationService) {}

  @Get()
  findAll(@Query() query: any): Promise<Operation[]> {
    return this.operationService.findAll(query);
  }

  @Get('stats')
  getStats(): Promise<any> {
    return this.operationService.getStats();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Operation> {
    const op = await this.operationService.findOne(id);
    if (!op) throw new HttpException('作业指令不存在', HttpStatus.NOT_FOUND);
    return op;
  }

  @Post()
  create(@Body() data: Partial<Operation>): Promise<Operation> {
    return this.operationService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Partial<Operation>): Promise<Operation> {
    return this.operationService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.operationService.remove(id);
  }

  @Post(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: OperationStatus): Promise<Operation> {
    return this.operationService.updateStatus(id, status);
  }

  @Post(':id/progress')
  updateProgress(@Param('id') id: string, @Body('progress') progress: number): Promise<Operation> {
    return this.operationService.updateProgress(id, progress);
  }
}

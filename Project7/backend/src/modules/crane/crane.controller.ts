import { Controller, Get, Post, Put, Delete, Param, Body, HttpException, HttpStatus } from '@nestjs/common';
import { CraneService } from './crane.service';
import { Crane, CraneStatus } from '../../database/entities/crane.entity';

@Controller('api/cranes')
export class CraneController {
  constructor(private readonly craneService: CraneService) {}

  @Get()
  findAll(): Promise<Crane[]> {
    return this.craneService.findAll();
  }

  @Get('stats')
  getStats(): Promise<any> {
    return this.craneService.getStats();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Crane> {
    const crane = await this.craneService.findOne(id);
    if (!crane) throw new HttpException('龙门吊不存在', HttpStatus.NOT_FOUND);
    return crane;
  }

  @Post()
  create(@Body() data: Partial<Crane>): Promise<Crane> {
    return this.craneService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Partial<Crane>): Promise<Crane> {
    return this.craneService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.craneService.remove(id);
  }

  @Post(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: CraneStatus): Promise<Crane> {
    return this.craneService.updateStatus(id, status);
  }

  @Post(':id/move')
  moveCrane(@Param('id') id: string, @Body() body: { x: number; z: number }): Promise<Crane> {
    return this.craneService.moveCrane(id, body.x, body.z);
  }
}

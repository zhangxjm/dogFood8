import { Controller, Get, Post, Put, Delete, Param, Body, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ContainerService } from './container.service';
import { Container, ContainerStatus } from '../../database/entities/container.entity';

@Controller('api/containers')
export class ContainerController {
  constructor(private readonly containerService: ContainerService) {}

  @Get()
  findAll(@Query() query: any): Promise<Container[]> {
    return this.containerService.findAll(query);
  }

  @Get('stats')
  getStats(): Promise<any> {
    return this.containerService.getStats();
  }

  @Get('code/:code')
  async findByCode(@Param('code') code: string): Promise<Container> {
    const c = await this.containerService.findByCode(code);
    if (!c) throw new HttpException('集装箱不存在', HttpStatus.NOT_FOUND);
    return c;
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Container> {
    const c = await this.containerService.findOne(id);
    if (!c) throw new HttpException('集装箱不存在', HttpStatus.NOT_FOUND);
    return c;
  }

  @Post()
  create(@Body() data: Partial<Container>): Promise<Container> {
    return this.containerService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Partial<Container>): Promise<Container> {
    return this.containerService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.containerService.remove(id);
  }

  @Post(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: ContainerStatus): Promise<Container> {
    return this.containerService.updateStatus(id, status);
  }

  @Post(':id/move')
  moveContainer(@Param('id') id: string, @Body() body: { x: number; y: number; z: number }): Promise<Container> {
    return this.containerService.moveContainer(id, body.x, body.y, body.z);
  }
}

import { Controller, Get, Post, Put, Delete, Param, Body, HttpException, HttpStatus } from '@nestjs/common';
import { ShipService } from './ship.service';
import { Ship, ShipStatus } from '../../database/entities/ship.entity';

@Controller('api/ships')
export class ShipController {
  constructor(private readonly shipService: ShipService) {}

  @Get()
  findAll(): Promise<Ship[]> {
    return this.shipService.findAll();
  }

  @Get('stats')
  getStats(): Promise<any> {
    return this.shipService.getStats();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Ship> {
    const ship = await this.shipService.findOne(id);
    if (!ship) {
      throw new HttpException('船舶不存在', HttpStatus.NOT_FOUND);
    }
    return ship;
  }

  @Post()
  create(@Body() data: Partial<Ship>): Promise<Ship> {
    return this.shipService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Partial<Ship>): Promise<Ship> {
    return this.shipService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.shipService.remove(id);
  }

  @Post(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: ShipStatus): Promise<Ship> {
    return this.shipService.updateStatus(id, status);
  }
}

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/db.service';
import { Ship, ShipStatus } from '../../database/entities/ship.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ShipService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(): Promise<Ship[]> {
    return this.db.findAll<Ship>('ships');
  }

  async findOne(id: string): Promise<Ship | null> {
    return this.db.findOne<Ship>('ships', id);
  }

  async create(data: Partial<Ship>): Promise<Ship> {
    const id = data.id || uuidv4();
    const ship: any = {
      id,
      name: data.name || 'Unnamed',
      imoNumber: data.imoNumber || '',
      length: data.length || 0,
      capacity: data.capacity || 0,
      containersOnBoard: data.containersOnBoard || 0,
      x: data.x || 0,
      y: data.y || 0,
      z: data.z || 0,
      rotation: data.rotation || 0,
      destination: data.destination || '',
      status: data.status || 'anchored',
      targetBerth: data.targetBerth || 0,
      speed: data.speed || 0,
      flag: data.flag || '',
      agent: data.agent || '',
      eta: data.eta || '',
      etd: data.etd || '',
    };
    this.db.insert('ships', ship);
    return ship;
  }

  async update(id: string, data: Partial<Ship>): Promise<Ship | null> {
    const d: any = { ...data };
    delete d.id;
    delete d.createdAt;
    this.db.update('ships', id, d);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    this.db.remove('ships', id);
  }

  async updateStatus(id: string, status: ShipStatus): Promise<Ship | null> {
    return this.update(id, { status } as any);
  }

  async getStats(): Promise<any> {
    const total = this.db.count('ships');
    const docked = this.db.count('ships', 'status = ?', ['docked']);
    const loading = this.db.count('ships', 'status = ?', ['loading']);
    const unloading = this.db.count('ships', 'status = ?', ['unloading']);
    const approaching = this.db.count('ships', 'status = ?', ['approaching']);
    const anchored = this.db.count('ships', 'status = ?', ['anchored']);
    const departing = this.db.count('ships', 'status = ?', ['departing']);
    return { total, docked, loading, unloading, approaching, anchored, departing };
  }
}

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/db.service';
import { Crane, CraneStatus } from '../../database/entities/crane.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CraneService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(): Promise<Crane[]> {
    return this.db.findAll<Crane>('cranes');
  }

  async findOne(id: string): Promise<Crane | null> {
    return this.db.findOne<Crane>('cranes', id);
  }

  async create(data: Partial<Crane>): Promise<Crane> {
    const id = data.id || uuidv4();
    const c: any = {
      id,
      name: data.name || 'Crane',
      type: data.type || 'quay',
      status: data.status || 'idle',
      x: data.x || 0,
      y: data.y || 0,
      z: data.z || 0,
      rotation: data.rotation || 0,
      trolleyX: data.trolleyX || data.x || 0,
      liftHeight: data.liftHeight || 15,
      currentContainerId: data.currentContainerId || '',
      targetContainerId: data.targetContainerId || '',
      targetX: data.targetX || 0,
      targetZ: data.targetZ || 0,
      efficiency: data.efficiency || 0,
      totalMoves: data.totalMoves || 0,
      operatorName: data.operatorName || '',
      lastMaintenance: data.lastMaintenance || '',
    };
    this.db.insert('cranes', c);
    return c;
  }

  async update(id: string, data: Partial<Crane>): Promise<Crane | null> {
    const d: any = { ...data };
    delete d.id;
    delete d.createdAt;
    this.db.update('cranes', id, d);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    this.db.remove('cranes', id);
  }

  async updateStatus(id: string, status: CraneStatus): Promise<Crane | null> {
    return this.update(id, { status } as any);
  }

  async moveCrane(id: string, x: number, z: number): Promise<Crane | null> {
    return this.update(id, { targetX: x, targetZ: z, status: 'moving' } as any);
  }

  async getStats(): Promise<any> {
    const total = this.db.count('cranes');
    const idle = this.db.count('cranes', 'status = ?', ['idle']);
    const loading = this.db.count('cranes', 'status = ?', ['loading']);
    const unloading = this.db.count('cranes', 'status = ?', ['unloading']);
    const moving = this.db.count('cranes', 'status = ?', ['moving']);
    const maintenance = this.db.count('cranes', 'status = ?', ['maintenance']);
    const byType = {
      quay: this.db.count('cranes', 'type = ?', ['quay']),
      yard: this.db.count('cranes', 'type = ?', ['yard']),
      rubber: this.db.count('cranes', 'type = ?', ['rubber']),
    };
    return { total, idle, loading, unloading, moving, maintenance, byType };
  }
}

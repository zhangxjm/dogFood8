import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/db.service';
import { Container, ContainerStatus } from '../../database/entities/container.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ContainerService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(query: any = {}): Promise<Container[]> {
    const conds: string[] = [];
    const params: any[] = [];
    if (query.status) { conds.push('status = ?'); params.push(query.status); }
    if (query.size) { conds.push('size = ?'); params.push(query.size); }
    if (query.stackYard) { conds.push('stackYard = ?'); params.push(query.stackYard); }
    if (query.code) { conds.push('code LIKE ?'); params.push('%' + query.code + '%'); }
    const where = conds.length ? conds.join(' AND ') : undefined;
    return this.db.findAll<Container>('containers', where, params, undefined, query.limit || 500);
  }

  async findOne(id: string): Promise<Container | null> {
    return this.db.findOne<Container>('containers', id);
  }

  async findByCode(code: string): Promise<Container | null> {
    const rows = this.db.findAll<Container>('containers', 'code LIKE ?', [code], undefined, 1);
    return rows[0] || null;
  }

  async create(data: Partial<Container>): Promise<Container> {
    const id = data.id || uuidv4();
    const c: any = {
      id,
      code: data.code || 'CONT' + Math.random().toString(36).substr(2, 8).toUpperCase(),
      size: data.size || '20ft',
      content: data.content || '',
      weight: data.weight || 0,
      status: data.status || 'stacked',
      x: data.x || 0,
      y: data.y || 0,
      z: data.z || 0,
      stackYard: data.stackYard || '',
      bay: data.bay || 0,
      row: data.row || 0,
      tier: data.tier || 0,
      fromPort: data.fromPort || '',
      toPort: data.toPort || '',
      carrier: data.carrier || '',
      owner: data.owner || '',
      customsStatus: data.customsStatus || '',
      currentShipId: data.currentShipId || '',
      targetCraneId: data.targetCraneId || '',
    };
    this.db.insert('containers', c);
    return c;
  }

  async update(id: string, data: Partial<Container>): Promise<Container | null> {
    const d: any = { ...data };
    delete d.id;
    delete d.createdAt;
    this.db.update('containers', id, d);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    this.db.remove('containers', id);
  }

  async updateStatus(id: string, status: ContainerStatus): Promise<Container | null> {
    return this.update(id, { status } as any);
  }

  async moveContainer(id: string, x: number, y: number, z: number): Promise<Container | null> {
    return this.update(id, { x, y, z, status: 'moving' } as any);
  }

  async getStats(): Promise<any> {
    const total = this.db.count('containers');
    const stacked = this.db.count('containers', 'status = ?', ['stacked']);
    const moving = this.db.count('containers', 'status = ?', ['moving']);
    const onboard = this.db.count('containers', 'status = ?', ['onboard']);
    const loading = this.db.count('containers', 'status = ?', ['loading']);
    const unloading = this.db.count('containers', 'status = ?', ['unloading']);
    const bySize = {
      '20ft': this.db.count('containers', 'size = ?', ['20ft']),
      '40ft': this.db.count('containers', 'size = ?', ['40ft']),
      '40hc': this.db.count('containers', 'size = ?', ['40hc']),
    };
    return { total, stacked, moving, onboard, loading, unloading, bySize };
  }
}

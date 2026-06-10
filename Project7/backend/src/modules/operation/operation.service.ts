import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/db.service';
import { Operation, OperationStatus } from '../../database/entities/operation.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OperationService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(query: any = {}): Promise<Operation[]> {
    const conds: string[] = [];
    const params: any[] = [];
    if (query.status) { conds.push('status = ?'); params.push(query.status); }
    if (query.type) { conds.push('type = ?'); params.push(query.type); }
    if (query.priority) { conds.push('priority = ?'); params.push(query.priority); }
    const where = conds.length ? conds.join(' AND ') : undefined;
    return this.db.findAll<Operation>('operations', where, params, 'createdAt DESC', query.limit || 200);
  }

  async findOne(id: string): Promise<Operation | null> {
    return this.db.findOne<Operation>('operations', id);
  }

  async create(data: Partial<Operation>): Promise<Operation> {
    const id = data.id || uuidv4();
    const now = new Date().toISOString();
    const o: any = {
      id,
      name: data.name || 'Operation',
      type: data.type || 'move',
      status: data.status || 'pending',
      priority: data.priority || 'medium',
      targetType: data.targetType || '',
      targetId: data.targetId || '',
      craneId: data.craneId || '',
      shipId: data.shipId || '',
      containerId: data.containerId || '',
      fromX: data.fromX || 0,
      fromY: data.fromY || 0,
      fromZ: data.fromZ || 0,
      toX: data.toX || 0,
      toY: data.toY || 0,
      toZ: data.toZ || 0,
      assignedUser: data.assignedUser || '',
      description: data.description || '',
      notes: data.notes || '',
      progress: data.progress || 0,
      startTime: data.status === 'in_progress' ? now : '',
      endTime: '',
      estimatedDuration: data.estimatedDuration || 0,
    };
    this.db.insert('operations', o);
    return o;
  }

  async update(id: string, data: Partial<Operation>): Promise<Operation | null> {
    const d: any = { ...data };
    delete d.id;
    delete d.createdAt;
    this.db.update('operations', id, d);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    this.db.remove('operations', id);
  }

  async updateStatus(id: string, status: OperationStatus): Promise<Operation | null> {
    const data: any = { status };
    if (status === 'in_progress') data.startTime = new Date().toISOString();
    if (status === 'completed' || status === 'cancelled' || status === 'failed') {
      data.endTime = new Date().toISOString();
      if (status === 'completed') data.progress = 100;
    }
    return this.update(id, data);
  }

  async updateProgress(id: string, progress: number): Promise<Operation | null> {
    return this.update(id, { progress: Math.max(0, Math.min(100, progress)) } as any);
  }

  async getStats(): Promise<any> {
    const total = this.db.count('operations');
    const pending = this.db.count('operations', 'status = ?', ['pending']);
    const inProgress = this.db.count('operations', 'status = ?', ['in_progress']);
    const completed = this.db.count('operations', 'status = ?', ['completed']);
    const cancelled = this.db.count('operations', 'status = ?', ['cancelled']);
    const failed = this.db.count('operations', 'status = ?', ['failed']);
    const byType = {
      load: this.db.count('operations', 'type = ?', ['load']),
      unload: this.db.count('operations', 'type = ?', ['unload']),
      move: this.db.count('operations', 'type = ?', ['move']),
      dock: this.db.count('operations', 'type = ?', ['dock']),
      undock: this.db.count('operations', 'type = ?', ['undock']),
      inspect: this.db.count('operations', 'type = ?', ['inspect']),
    };
    const byPriority = {
      low: this.db.count('operations', 'priority = ?', ['low']),
      medium: this.db.count('operations', 'priority = ?', ['medium']),
      high: this.db.count('operations', 'priority = ?', ['high']),
      urgent: this.db.count('operations', 'priority = ?', ['urgent']),
    };
    return { total, pending, inProgress, completed, cancelled, failed, byType, byPriority };
  }
}

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/db.service';
import { CongestionRecord } from '../../database/entities/congestion-record.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CongestionService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(limit = 100): Promise<CongestionRecord[]> {
    return this.db.findAll<CongestionRecord>('congestion_records', undefined, undefined, 'createdAt DESC', limit);
  }

  async getLatest(): Promise<CongestionRecord | null> {
    const rows = this.db.findAll<CongestionRecord>('congestion_records', undefined, undefined, 'createdAt DESC', 1);
    return rows[0] || null;
  }

  async create(data: Partial<CongestionRecord>): Promise<CongestionRecord> {
    const id = data.id || uuidv4();
    const r: any = {
      id,
      location: data.location || '',
      level: data.level || 'low',
      score: data.score || 0,
      waitingShips: data.waitingShips || 0,
      activeCranes: data.activeCranes || 0,
      pendingOperations: data.pendingOperations || 0,
      stackedContainers: data.stackedContainers || 0,
      averageWaitTime: data.averageWaitTime || 0,
      prediction: data.prediction || '',
      suggestions: data.suggestions || '',
      timestamp: new Date().toISOString(),
    };
    this.db.insert('congestion_records', r);
    return r;
  }

  async getHistory(hours = 24): Promise<any> {
    const records = this.db.findAll<CongestionRecord>('congestion_records', undefined, undefined, 'createdAt DESC', 200).reverse();
    return {
      timestamps: records.map(r => r.createdAt),
      scores: records.map(r => r.score),
      levels: records.map(r => r.level),
      waitingShips: records.map(r => r.waitingShips),
      pendingOperations: records.map(r => r.pendingOperations),
    };
  }

  async getPredictions(): Promise<any> {
    const latest = await this.getLatest();
    if (!latest) return null;
    const baseScore = latest.score;
    const predictions = [];
    for (let i = 1; i <= 6; i++) {
      const variance = (Math.random() - 0.5) * 20;
      const predicted = Math.max(0, Math.min(100, Math.round(baseScore + variance * i * 0.3)));
      let level = 'low';
      if (predicted >= 80) level = 'critical';
      else if (predicted >= 60) level = 'high';
      else if (predicted >= 35) level = 'medium';
      predictions.push({
        offsetMinutes: i * 10,
        predictedScore: predicted,
        predictedLevel: level,
      });
    }
    return {
      currentScore: baseScore,
      currentLevel: latest.level,
      predictions,
      recommendation: latest.suggestions,
    };
  }
}

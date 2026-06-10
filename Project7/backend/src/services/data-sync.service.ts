import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DatabaseService } from '../database/db.service';
import { EventsGateway } from '../gateway/events.gateway';
import { RedisService } from '../redis/redis.service';
import { CongestionService } from '../modules/congestion/congestion.service';

@Injectable()
export class DataSyncService {
  constructor(
    private readonly db: DatabaseService,
    private readonly eventsGateway: EventsGateway,
    private readonly redisService: RedisService,
    private readonly congestionService: CongestionService,
  ) {}

  @Interval(5000)
  async analyzeCongestion() {
    try {
      const waitingShips = this.db.count('ships', 'status = ? OR status = ?', ['approaching', 'anchored']);
      const activeCranes = this.db.count('cranes', 'status IN (?)', ['loading']) +
        this.db.count('cranes', 'status = ?', ['unloading']) +
        this.db.count('cranes', 'status = ?', ['moving']);
      const pendingOps = this.db.count('operations', 'status = ?', ['pending']);
      const stackedContainers = this.db.count('containers', 'status = ?', ['stacked']);

      const shipScore = Math.min(waitingShips * 10, 40);
      const craneScore = Math.min(activeCranes * 4, 20);
      const opScore = Math.min(pendingOps * 1.5, 25);
      const containerScore = Math.min((stackedContainers / 150) * 15, 15);

      const score = Math.round(shipScore + craneScore + opScore + containerScore);

      let level: any = 'low';
      let prediction = '港口运行正常';
      let suggestions = '保持当前作业节奏';

      if (score >= 80) {
        level = 'critical';
        prediction = '预计30分钟内将出现严重拥堵';
        suggestions = '建议临时开放备用泊位，增加作业班次';
      } else if (score >= 60) {
        level = 'high';
        prediction = '预计1小时内拥堵可能加剧';
        suggestions = '建议优先调度重点船舶，合理分配龙门吊资源';
      } else if (score >= 35) {
        level = 'medium';
        prediction = '港口作业量处于较高水平';
        suggestions = '建议关注船舶靠泊计划，提前规划堆场空间';
      }

      const avgWait = Math.round(waitingShips * 15 + pendingOps * 5);

      this.congestionService.create({
        location: '全港',
        level,
        score,
        waitingShips,
        activeCranes,
        pendingOperations: pendingOps,
        stackedContainers,
        averageWaitTime: avgWait,
        prediction,
        suggestions,
      });

      const alertData = {
        level, score, waitingShips, activeCranes,
        pendingOps, stackedContainers,
        averageWaitTime: avgWait, prediction, suggestions,
        timestamp: Date.now(),
      };

      await this.redisService.set('port:congestion', JSON.stringify(alertData), 15);

      if (level === 'high' || level === 'critical') {
        this.eventsGateway.broadcastCongestionAlert(alertData);
      } else {
        this.eventsGateway.broadcastPortUpdate({ type: 'congestion', data: alertData });
      }
    } catch (e) {}
  }
}

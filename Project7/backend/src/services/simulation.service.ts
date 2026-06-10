import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DatabaseService } from '../database/db.service';
import { EventsGateway } from '../gateway/events.gateway';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class SimulationService {
  private tickCount = 0;

  constructor(
    private readonly db: DatabaseService,
    private readonly eventsGateway: EventsGateway,
    private readonly redisService: RedisService,
  ) {}

  @Interval(2000)
  async simulateTick() {
    this.tickCount++;

    try {
      await this.simulateShips();
      await this.simulateCranes();
      await this.simulateOperations();
      await this.broadcastStatistics();

      if (this.tickCount % 3 === 0) {
        await this.simulateContainers();
      }
    } catch (e) {}
  }

  private async simulateShips() {
    const ships = this.db.findAll<any>('ships');
    const updates: any[] = [];

    for (const ship of ships) {
      let changed = false;

      if (ship.status === 'approaching' && ship.speed > 0) {
        const targetZ = -150 + (ship.targetBerth || 0) * 40;
        const dz = targetZ - ship.z;
        if (Math.abs(dz) > ship.speed) {
          ship.z += Math.sign(dz) * ship.speed;
          ship.x += Math.sin(this.tickCount * 0.1) * 0.1;
          changed = true;
        } else {
          ship.z = targetZ;
          ship.speed = 0;
          ship.status = 'docked';
          changed = true;
        }
      } else if (ship.status === 'departing' && ship.speed < 3) {
        ship.speed += 0.1;
        ship.z -= ship.speed;
        ship.x -= 0.05;
        changed = true;
      } else if (ship.status === 'loading' || ship.status === 'unloading') {
        if (Math.random() < 0.05) {
          const delta = ship.status === 'loading' ? 1 : -1;
          ship.containersOnBoard = Math.max(0, Math.min(ship.capacity || 5000, (ship.containersOnBoard || 0) + delta));
          changed = true;
        }
      }

      if (changed) {
        this.db.update('ships', ship.id, {
          x: ship.x, y: ship.y, z: ship.z,
          speed: ship.speed, status: ship.status,
          containersOnBoard: ship.containersOnBoard,
        });
        updates.push(ship);
        await this.redisService.set(`ship:${ship.id}`, JSON.stringify(ship), 30);
      }
    }

    if (updates.length > 0) {
      this.eventsGateway.broadcastShipUpdate({ ships: updates, timestamp: Date.now() });
    }
  }

  private async simulateCranes() {
    const cranes = this.db.findAll<any>('cranes');
    const updates: any[] = [];

    for (let i = 0; i < cranes.length; i++) {
      const crane = cranes[i];
      let changed = false;

      if (crane.status === 'loading' || crane.status === 'unloading' || crane.status === 'moving') {
        const targetX = crane.targetX || crane.x;
        const targetZ = crane.targetZ || crane.z;
        const dx = targetX - crane.x;
        const dz = targetZ - crane.z;

        if (Math.abs(dx) > 0.5) {
          crane.x += Math.sign(dx) * 0.5;
          changed = true;
        }
        if (Math.abs(dz) > 0.3) {
          crane.z += Math.sign(dz) * 0.3;
          changed = true;
        }

        crane.trolleyX = crane.x + Math.sin(this.tickCount * 0.15 + i) * 5;
        crane.liftHeight = 15 + Math.cos(this.tickCount * 0.2) * 8;
        crane.rotation = Math.sin(this.tickCount * 0.08) * 0.1;
        changed = true;

        if (Math.random() < 0.01) {
          crane.totalMoves = (crane.totalMoves || 0) + 1;
        }
      } else if (crane.status === 'idle') {
        crane.rotation = Math.sin(this.tickCount * 0.03 + i) * 0.02;
        if (Math.random() < 0.005) {
          crane.trolleyX = crane.x + Math.sin(this.tickCount * 0.1) * 3;
        }
      }

      if (changed) {
        this.db.update('cranes', crane.id, {
          x: crane.x, z: crane.z, rotation: crane.rotation,
          trolleyX: crane.trolleyX, liftHeight: crane.liftHeight,
          totalMoves: crane.totalMoves,
        });
        updates.push(crane);
      }
    }

    if (updates.length > 0) {
      this.eventsGateway.broadcastCraneUpdate({ cranes: updates, timestamp: Date.now() });
    }
  }

  private async simulateContainers() {
    const containers = this.db.findAll<any>('containers', 'status = ?', ['moving']);
    if (containers.length > 0) {
      for (const c of containers) {
        c.x += (Math.random() - 0.5) * 1;
        c.y = 5 + Math.sin(this.tickCount * 0.3) * 3;
        c.z += (Math.random() - 0.5) * 1;
        this.db.update('containers', c.id, { x: c.x, y: c.y, z: c.z });
      }
      this.eventsGateway.broadcastContainerUpdate({ containers, timestamp: Date.now() });
    }
  }

  private async simulateOperations() {
    const ops = this.db.findAll<any>('operations', 'status = ?', ['in_progress']);
    const updates: any[] = [];

    for (const op of ops) {
      if ((op.progress || 0) < 100) {
        const newProgress = Math.min(100, (op.progress || 0) + Math.random() * 3);
        const data: any = { progress: newProgress };
        if (newProgress >= 100) {
          data.status = 'completed';
          data.endTime = new Date().toISOString();
        }
        this.db.update('operations', op.id, data);
        updates.push({ ...op, ...data });
      }
    }

    if (updates.length > 0) {
      this.eventsGateway.broadcastOperationUpdate({ operations: updates, timestamp: Date.now() });
    }
  }

  private async broadcastStatistics() {
    const shipCount = this.db.count('ships');
    const dockedCount = this.db.count('ships', 'status = ?', ['docked']);
    const containerCount = this.db.count('containers');
    const activeCraneCount = this.db.count('cranes', 'status IN (?)', ['loading']) +
      this.db.count('cranes', 'status = ?', ['unloading']);
    const pendingOps = this.db.count('operations', 'status = ?', ['pending']);
    const progressOps = this.db.count('operations', 'status = ?', ['in_progress']);
    const completedOps = this.db.count('operations', 'status = ?', ['completed']);

    const stats = {
      shipCount, dockedCount, containerCount, activeCraneCount,
      pendingOps, progressOps, completedOps,
      tick: this.tickCount, timestamp: Date.now(),
    };

    await this.redisService.set('port:statistics', JSON.stringify(stats), 10);
    this.eventsGateway.broadcastStatistics(stats);
  }
}

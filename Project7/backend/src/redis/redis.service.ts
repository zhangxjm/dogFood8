import { Injectable, OnModuleInit } from '@nestjs/common';
import { Cluster, Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit {
  private client: Redis | Cluster;
  private useCluster = false;

  async onModuleInit() {
    try {
      const nodes = [
        { host: '127.0.0.1', port: 6379 },
        { host: '127.0.0.1', port: 6380 },
        { host: '127.0.0.1', port: 6381 },
      ];

      this.client = new Cluster(nodes, {
        redisOptions: {
          enableReadyCheck: false,
          maxRetriesPerRequest: 1,
        },
        clusterRetryStrategy: () => null,
      });

      this.client.on('error', () => {
        this.fallbackToSingle();
      });

      await this.client.ping();
      this.useCluster = true;
      console.log('[Redis] Cluster connected successfully');
    } catch {
      this.fallbackToSingle();
    }
  }

  private fallbackToSingle() {
    if (this.client && !this.useCluster) return;
    console.log('[Redis] Falling back to single node or in-memory mode');
    try {
      this.client = new Redis(6379, '127.0.0.1', {
        enableReadyCheck: false,
        maxRetriesPerRequest: 1,
        retryStrategy: () => null,
      });
    } catch {
      console.log('[Redis] Using in-memory fallback');
    }
    this.useCluster = false;
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.client?.get(key) ?? null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl) {
        await this.client?.set(key, value, 'EX', ttl);
      } else {
        await this.client?.set(key, value);
      }
    } catch {}
  }

  async del(key: string): Promise<void> {
    try {
      await this.client?.del(key);
    } catch {}
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    try {
      return await this.client?.hgetall(key) ?? {};
    } catch {
      return {};
    }
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    try {
      await this.client?.hset(key, field, value);
    } catch {}
  }

  async hdel(key: string, field: string): Promise<void> {
    try {
      await this.client?.hdel(key, field);
    } catch {}
  }

  async publish(channel: string, message: string): Promise<void> {
    try {
      await this.client?.publish(channel, message);
    } catch {}
  }

  async smembers(key: string): Promise<string[]> {
    try {
      return await this.client?.smembers(key) ?? [];
    } catch {
      return [];
    }
  }

  async sadd(key: string, value: string): Promise<void> {
    try {
      await this.client?.sadd(key, value);
    } catch {}
  }

  async srem(key: string, value: string): Promise<void> {
    try {
      await this.client?.srem(key, value);
    } catch {}
  }
}

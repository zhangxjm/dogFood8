import { Module, Global, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from './db.service';
import { join } from 'path';
import * as fs from 'fs';

@Global()
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule implements OnModuleInit {
  constructor(private readonly dbService: DatabaseService) {}

  async onModuleInit() {
    const dbDir = join(process.cwd(), 'data');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    const dbPath = join(dbDir, 'port.db');
    const exists = fs.existsSync(dbPath);
    await this.dbService.init(dbPath);
    await this.dbService.initSchema();
    if (!exists) {
      console.log('[Database] New database created');
    } else {
      console.log('[Database] Connected to existing database');
    }
  }
}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { ShipModule } from './modules/ship/ship.module';
import { ContainerModule } from './modules/container/container.module';
import { CraneModule } from './modules/crane/crane.module';
import { OperationModule } from './modules/operation/operation.module';
import { CongestionModule } from './modules/congestion/congestion.module';
import { EventsGateway } from './gateway/events.gateway';
import { SimulationService } from './services/simulation.service';
import { DataSyncService } from './services/data-sync.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    RedisModule,
    ShipModule,
    ContainerModule,
    CraneModule,
    OperationModule,
    CongestionModule,
  ],
  providers: [EventsGateway, SimulationService, DataSyncService],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { CraneController } from './crane.controller';
import { CraneService } from './crane.service';

@Module({
  controllers: [CraneController],
  providers: [CraneService],
  exports: [CraneService],
})
export class CraneModule {}

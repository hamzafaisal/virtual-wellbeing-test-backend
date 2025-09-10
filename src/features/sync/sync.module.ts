import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Client } from '../../database/models/client.model';
import { Appointment } from '../../database/models/appointment.model';

@Module({
	imports: [ScheduleModule.forRoot(), SequelizeModule.forFeature([Client, Appointment])],
	providers: [SyncService],
	controllers: [SyncController],
})
export class SyncModule {}

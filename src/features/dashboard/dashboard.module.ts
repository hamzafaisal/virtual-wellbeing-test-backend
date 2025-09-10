import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Client } from '../../database/models/client.model';
import { Appointment } from '../../database/models/appointment.model';

@Module({
	imports: [SequelizeModule.forFeature([Client, Appointment])],
	providers: [DashboardService],
	controllers: [DashboardController],
})
export class DashboardModule {}

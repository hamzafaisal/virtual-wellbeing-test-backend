import { IsEnum, IsISO8601, IsOptional, IsString } from 'class-validator';
import { AppointmentStatus } from '../../../database/models/appointment.model';

export class UpdateAppointmentDto {
	@IsOptional()
	@IsISO8601()
	scheduledAt?: string;

	@IsOptional()
	@IsEnum(AppointmentStatus)
	status?: AppointmentStatus;
}


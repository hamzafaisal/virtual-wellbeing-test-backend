import { IsEnum, IsISO8601, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { AppointmentStatus } from '../../../database/models/appointment.model';

export class AppointmentsQueryDto extends PaginationQueryDto {
	@IsOptional()
	@IsISO8601()
	from?: string;

	@IsOptional()
	@IsEnum(AppointmentStatus)
	status?: AppointmentStatus;
}
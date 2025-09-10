import { IsISO8601, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateAppointmentDto {

	@IsNumber()
	@IsNotEmpty()
	clientId!: number;

	@IsISO8601()
	@IsNotEmpty()
	scheduledAt!: string; // ISO string
}

import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { SUCCESS_CODES } from '../../common/constants/success-codes';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AppointmentsQueryDto } from './dto/appointments-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('appointments')
@UseGuards(JwtAuthGuard)
export class AppointmentsController {
	constructor(private readonly appointmentsService: AppointmentsService) {}

	@Get()
	async list(@Query() query: AppointmentsQueryDto) {
		const fromDate = query.from ? new Date(query.from) : undefined;
		const { page = 1, pageSize = 10, status } = query;
		const { rows, count } = await this.appointmentsService.list(fromDate, page, pageSize, status);
		return { code: SUCCESS_CODES.APPOINTMENTS_FETCHED, data: rows, meta: { page, pageSize, total: count, totalPages: Math.ceil(count / pageSize) } };
	}

	@Get(':id')
	async findOne(@Param('id', ParseIntPipe) id: number) {
		const appointment = await this.appointmentsService.findOne(id);
		return { code: SUCCESS_CODES.APPOINTMENT_FETCHED, data: appointment };
	}

	@Post()
	async create(@Body() dto: CreateAppointmentDto) {
		const created = await this.appointmentsService.create(dto);
		return { code: SUCCESS_CODES.APPOINTMENT_CREATED, data: created };
	}

	@Patch(':id')
	async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAppointmentDto) {
		const updated = await this.appointmentsService.update(id, dto);
		return { code: SUCCESS_CODES.APPOINTMENT_UPDATED, data: updated };
	}

	@Patch(':id/cancel')
	async cancel(@Param('id', ParseIntPipe) id: number) {
		const cancelled = await this.appointmentsService.cancel(id);
		return { code: SUCCESS_CODES.APPOINTMENT_CANCELLED, data: cancelled };
	}
}
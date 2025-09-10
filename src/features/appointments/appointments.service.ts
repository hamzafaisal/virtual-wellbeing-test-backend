import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { Appointment, AppointmentStatus } from '../../database/models/appointment.model';
import { Client } from '../../database/models/client.model';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { ERROR_CODES } from '../../common/constants/error-codes';
import { CreateAppointmentRequest, CreateAppointmentResponse } from '../sync/interfaces/sync.interface';
import { Op } from 'sequelize';

@Injectable()
export class AppointmentsService {
	private readonly mockServerUrl: string;

	constructor(
		@InjectModel(Appointment) private readonly appointmentModel: typeof Appointment,
		@InjectModel(Client) private readonly clientModel: typeof Client,
		private readonly configService: ConfigService,
	) {
		this.mockServerUrl = this.configService.get<string>('app.mockServerUrl') || 'https://8c836d59-ec97-444a-b3b0-1e94820d36a8.mock.pstmn.io';
	}

	async list(from: Date | undefined, page: number, pageSize: number, status?: AppointmentStatus) {
		const where: any = {};
		if (from) {
			where.scheduledAt = { [Op.gte]: from };
		}
		if (status) {
			where.status = status;
		}
		return this.appointmentModel.findAndCountAll({
			where,
			include: [{ model: Client }],
			order: [['scheduledAt', 'ASC']],
			limit: pageSize,
			offset: (page - 1) * pageSize,
			raw: true,
			nest: true,
		});
	}

	async findOne(id: number) {
		const appointment = await this.appointmentModel.findByPk(id, {
			include: [{ model: Client }],
			raw: true,
			nest: true,
		});
		if (!appointment) {
			throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Appointment not found' });
		}
		return appointment;
	}

	async create(dto: CreateAppointmentDto) {
		// First, verify the client exists
		let client = await this.clientModel.findOne({ where: { id: dto.clientId.toString() } });
		if (!client) {
			throw new NotFoundException({ code: ERROR_CODES.CLIENT_NOT_FOUND, message: 'Client not found' });
		}
		client = client? client.get({ plain: true }) : null;
		// Validate the scheduled date
		const when = new Date(dto.scheduledAt);
		if (Number.isNaN(when.getTime())) {
			throw new BadRequestException({ code: ERROR_CODES.VALIDATION_ERROR, message: 'Invalid scheduledAt' });
		}

		try {
			// Create appointment on mock server first
			const mockAppointment = await this.createAppointmentOnMockServer({
				client_id: dto.clientId.toString(),
				time: dto.scheduledAt,
			});
			// Then save to our database with the external ID from mock server
			const created = await (this.appointmentModel as any).create({
				externalId: mockAppointment.id + '_' +  new Date().toISOString(),
				clientExternalId: mockAppointment.client_id, // ✅ Use original client's external ID
				clientId: client?.id,
				scheduledAt: new Date(dto.scheduledAt), // becuase mock server call gives same  time for  every appointment
				status: AppointmentStatus.CONFIRMED,
			});
			return (created as any).get({ plain: true });
		} catch (error) {
			console.log('error', error);
			throw new BadRequestException({
				code: ERROR_CODES.EXTERNAL_API_ERROR,
				message: `Failed to create appointment: ${error.message}`,
			});
		}
	}

	async update(id: number, dto: UpdateAppointmentDto) {
		const appointment = await this.appointmentModel.findByPk(id);
		if (!appointment) {
			throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Appointment not found' });
		}

		// Validate scheduled date if provided
		if (dto.scheduledAt) {
			const when = new Date(dto.scheduledAt);
			if (Number.isNaN(when.getTime())) {
				throw new BadRequestException({ code: ERROR_CODES.VALIDATION_ERROR, message: 'Invalid scheduledAt' });
			}
		}

		// Update appointment
		const updateData: any = {};
		if (dto.scheduledAt) {
			updateData.scheduledAt = new Date(dto.scheduledAt);
		}
		if (dto.status) {
			updateData.status = dto.status;
		}

		await appointment.update(updateData);
		return (appointment as any).get({ plain: true });
	}

	async cancel(id: number) {
		const appointment = await this.appointmentModel.findByPk(id);
		if (!appointment) {
			throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Appointment not found' });
		}

		await appointment.update({ status: AppointmentStatus.CANCELLED });
		return (appointment as any).get({ plain: true });
	}

	private async createAppointmentOnMockServer(request: CreateAppointmentRequest): Promise<CreateAppointmentResponse> {
		const url = `${this.mockServerUrl}/appointments`;
		
		try {
			const response = await fetch(url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'User-Agent': 'Virtual-Wellness-API/1.0',
				},
				body: JSON.stringify(request),
				signal: AbortSignal.timeout(30000), // 30 seconds timeout
			});

			if (!response.ok) {
				throw new Error(`HTTP ${response.status}: ${response.statusText}`);
			}

			const data = await response.json();
			
			// Validate response structure
			if (!data.id || !data.client_id || !data.time) {
				throw new Error('Invalid response structure from mock server');
			}

			return data as CreateAppointmentResponse;
		} catch (error) {
			if (error.name === 'AbortError') {
				throw new Error('Request timeout after 30 seconds');
			}
			
			if (error.name === 'TypeError' && error.message.includes('fetch')) {
				throw new Error('Network error connecting to mock server');
			}
			
			throw new Error(`Failed to create appointment on mock server: ${error.message}`);
		}
	}
}
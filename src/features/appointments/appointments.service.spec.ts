import { AppointmentsService } from './appointments.service';
import { Appointment, AppointmentStatus } from '../../database/models/appointment.model';
import { Client } from '../../database/models/client.model';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

describe('AppointmentsService', () => {
	let service: AppointmentsService;
	const appointmentModelMock = {
		findAndCountAll: jest.fn(),
		create: jest.fn(),
		findByPk: jest.fn(),
	} as unknown as typeof Appointment;
	
	const clientModelMock = {
		findOne: jest.fn(),
	} as unknown as typeof Client;
	
	const configServiceMock = {
		get: jest.fn().mockReturnValue('https://mock-server.com'),
	} as unknown as ConfigService;

	beforeEach(() => {
		jest.clearAllMocks();
		service = new AppointmentsService(
			appointmentModelMock, 
			clientModelMock, 
			configServiceMock
		);
	});

	it('lists appointments with pagination', async () => {
		(appointmentModelMock.findAndCountAll as any) = jest.fn().mockResolvedValue({ rows: [], count: 0 });
		const res = await service.list(new Date('2025-06-01T00:00:00Z'), 1, 10);
		expect(appointmentModelMock.findAndCountAll).toHaveBeenCalled();
		expect(res).toEqual({ rows: [], count: 0 });
	});

	it('lists appointments with status filter', async () => {
		(appointmentModelMock.findAndCountAll as any) = jest.fn().mockResolvedValue({ 
			rows: [{ id: 1, status: 'confirmed' }], 
			count: 1 
		});
		
		const res = await service.list(undefined, 1, 10, AppointmentStatus.CONFIRMED);
		expect(appointmentModelMock.findAndCountAll).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					status: AppointmentStatus.CONFIRMED
				})
			})
		);
		expect(res.rows).toHaveLength(1);
	});

	it('finds appointment by id', async () => {
		const mockAppointment = { id: 1, clientId: 1, status: 'confirmed' };
		(appointmentModelMock.findByPk as any) = jest.fn().mockResolvedValue(mockAppointment);
		
		const result = await service.findOne(1);
		expect(appointmentModelMock.findByPk).toHaveBeenCalledWith(1, expect.any(Object));
		expect(result).toEqual(mockAppointment);
	});

	it('throws when appointment not found', async () => {
		(appointmentModelMock.findByPk as any) = jest.fn().mockResolvedValue(null);
		
		await expect(service.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
	});

	it('throws when client not found on create', async () => {
		(clientModelMock.findOne as any) = jest.fn().mockResolvedValue(null);
		await expect(
			service.create({ clientId: 999, scheduledAt: '2025-07-20T09:00:00Z' }),
		).rejects.toBeInstanceOf(NotFoundException);
	});

	it('throws on invalid date', async () => {
		(clientModelMock.findOne as any) = jest.fn().mockResolvedValue({ id: 1, externalId: 'client1' });
		await expect(
			service.create({ clientId: 1, scheduledAt: 'invalid' as any }),
		).rejects.toBeInstanceOf(BadRequestException);
	});

	it('creates appointment when valid', async () => {
		(clientModelMock.findOne as any) = jest.fn().mockResolvedValue({ 
			id: 1, 
			externalId: 'client1' 
		});
		(appointmentModelMock.create as any) = jest.fn().mockResolvedValue({ 
			id: 123,
			get: jest.fn().mockReturnValue({ id: 123, status: 'confirmed' })
		});
		
		// Mock the fetch call for mock server
		global.fetch = jest.fn().mockResolvedValue({
			ok: true,
			json: jest.fn().mockResolvedValue({
				id: 'a3',
				client_id: '1',
				time: '2025-07-15T09:00:00Z'
			})
		});
		
		const created = await service.create({ clientId: 1, scheduledAt: '2025-07-20T09:00:00Z' });
		expect(appointmentModelMock.create).toHaveBeenCalled();
		expect(created.success).toBe(true);
	});

	it('updates appointment successfully', async () => {
		const mockAppointment = { 
			id: 1, 
			clientId: 1, 
			status: 'confirmed',
			save: jest.fn().mockResolvedValue(true),
			get: jest.fn().mockReturnValue({ id: 1, status: 'completed' })
		};
		(appointmentModelMock.findByPk as any) = jest.fn().mockResolvedValue(mockAppointment);
		
		const updateDto: UpdateAppointmentDto = { status: AppointmentStatus.COMPLETED };
		const result = await service.update(1, updateDto);
		
		expect(mockAppointment.status).toBe(AppointmentStatus.COMPLETED);
		expect(mockAppointment.save).toHaveBeenCalled();
		expect(result.success).toBe(true);
	});

	it('cancels appointment successfully', async () => {
		const mockAppointment = { 
			id: 1, 
			clientId: 1, 
			status: 'confirmed',
			save: jest.fn().mockResolvedValue(true),
			get: jest.fn().mockReturnValue({ id: 1, status: 'cancelled' })
		};
		(appointmentModelMock.findByPk as any) = jest.fn().mockResolvedValue(mockAppointment);
		
		const result = await service.cancel(1);
		
		expect(mockAppointment.status).toBe(AppointmentStatus.CANCELLED);
		expect(mockAppointment.save).toHaveBeenCalled();
		expect(result.success).toBe(true);
	});
});
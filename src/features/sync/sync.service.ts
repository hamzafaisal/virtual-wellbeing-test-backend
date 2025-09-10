import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { Client } from '../../database/models/client.model';
import { Appointment, AppointmentStatus } from '../../database/models/appointment.model';
import { MockClient, MockAppointment, SyncResult } from './interfaces/sync.interface';

@Injectable()
export class SyncService {
	private readonly logger = new Logger(SyncService.name);
	private readonly mockServerUrl: string;

	constructor(
		@InjectModel(Client) private readonly clientModel: typeof Client,
		@InjectModel(Appointment) private readonly appointmentModel: typeof Appointment,
		private readonly configService: ConfigService,
	) {
		this.mockServerUrl = this.configService.get<string>('app.mockServerUrl') || 'https://8c836d59-ec97-444a-b3b0-1e94820d36a8.mock.pstmn.io';
	}

	// Every 5 minutes by default; can be overridden by env SYNC_CRON
	@Cron(process.env.SYNC_CRON ?? '*/5 * * * *')
	async run() {
		this.logger.log('Starting scheduled sync from mock server...');
		try {
			const result = await this.syncFromMockServer();
			this.logger.log(`Scheduled sync completed: ${JSON.stringify(result)}`);
		} catch (error) {
			this.logger.error('Scheduled sync failed:', error);
		}
	}

	async syncFromMock(): Promise<SyncResult> {
		return await this.syncFromMockServer();
	}

	async syncFromMockServer(): Promise<SyncResult> {
		const result: SyncResult = {
			clientsProcessed: 0,
			clientsAdded: 0,
			clientsSkipped: 0,
			appointmentsProcessed: 0,
			appointmentsAdded: 0,
			appointmentsSkipped: 0,
			errors: [],
		};

		try {
			// Sync clients first
			await this.syncClients(result);
			
			// Then sync appointments
			await this.syncAppointments(result);
			
			this.logger.log(`Sync completed successfully: ${JSON.stringify(result)}`);
		} catch (error) {
			const errorMessage = `Sync failed: ${error.message}`;
			result.errors.push(errorMessage);
			this.logger.error(errorMessage, error.stack);
			throw error;
		}

		return result;
	}

	private async syncClients(result: SyncResult): Promise<void> {
		try {
			this.logger.log('Fetching clients from mock server...');
			const clients = await this.fetchFromMockServer<MockClient>('/clients');
			
			result.clientsProcessed = clients.length;
			this.logger.log(`Found ${clients.length} clients from mock server`);

			for (const client of clients) {
				try {
					const existingClient = await this.clientModel.findOne({
						where: { externalId: client.id },
					});

					if (!existingClient) {
						await this.clientModel.create({
							externalId: client.id,
							name: client.name,
							email: client.email,
							phone: client.phone,
						} as any);
						result.clientsAdded++;
						this.logger.log(`Added new client: ${client.name} (${client.email})`);
					} else {
						result.clientsSkipped++;
						this.logger.debug(`Client already exists: ${client.name} (${client.email})`);
					}
				} catch (error) {
					const errorMessage = `Failed to process client ${client.id}: ${error.message}`;
					result.errors.push(errorMessage);
					this.logger.error(errorMessage);
				}
			}
		} catch (error) {
			const errorMessage = `Failed to sync clients: ${error.message}`;
			result.errors.push(errorMessage);
			this.logger.error(errorMessage);
			throw error;
		}
	}

	private async syncAppointments(result: SyncResult): Promise<void> {
		try {
			this.logger.log('Fetching appointments from mock server...');
			const appointments = await this.fetchFromMockServer<MockAppointment>('/appointments');
			
			result.appointmentsProcessed = appointments.length;
			this.logger.log(`Found ${appointments.length} appointments from mock server`);

			for (const appointment of appointments) {
				try {
					const existingAppointment = await this.appointmentModel.findOne({
						where: { externalId: appointment.id },
					});

					if (!existingAppointment) {
						// Find the corresponding client
						const client = await this.clientModel.findOne({
							where: { externalId: appointment.client_id },
						});

						if (client) {
							await this.appointmentModel.create({
								externalId: appointment.id,
								clientExternalId: appointment.client_id,
								clientId: client.id,
								scheduledAt: new Date(appointment.time),
								status: AppointmentStatus.CONFIRMED, // Default status for synced appointments
							} as any);
							result.appointmentsAdded++;
							this.logger.log(`Added new appointment: ${appointment.id} for client ${appointment.client_id}`);
						} else {
							const errorMessage = `Client not found for appointment ${appointment.id}: ${appointment.client_id}`;
							result.errors.push(errorMessage);
							this.logger.warn(errorMessage);
						}
					} else {
						result.appointmentsSkipped++;
						this.logger.debug(`Appointment already exists: ${appointment.id}`);
					}
				} catch (error) {
					const errorMessage = `Failed to process appointment ${appointment.id}: ${error.message}`;
					result.errors.push(errorMessage);
					this.logger.error(errorMessage);
				}
			}
		} catch (error) {
			const errorMessage = `Failed to sync appointments: ${error.message}`;
			result.errors.push(errorMessage);
			this.logger.error(errorMessage);
			throw error;
		}
	}

	private async fetchFromMockServer<T>(endpoint: string): Promise<T[]> {
		const url = `${this.mockServerUrl}${endpoint}`;
		this.logger.debug(`Fetching from: ${url}`);

		try {
			const response = await fetch(url, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					'User-Agent': 'Virtual-Wellness-Sync/1.0',
				},
				// Add timeout
				signal: AbortSignal.timeout(30000), // 30 seconds timeout
			});

			if (!response.ok) {
				throw new Error(`HTTP ${response.status}: ${response.statusText}`);
			}

			const data = await response.json();
			
			if (!Array.isArray(data)) {
				throw new Error('Expected array response from mock server');
			}

			this.logger.debug(`Successfully fetched ${data.length} items from ${endpoint}`);
			return data;
		} catch (error) {
			if (error.name === 'AbortError') {
				throw new Error(`Request timeout after 30 seconds for ${url}`);
			}
			
			if (error.name === 'TypeError' && error.message.includes('fetch')) {
				throw new Error(`Network error connecting to mock server: ${url}`);
			}
			
			throw new Error(`Failed to fetch from mock server ${url}: ${error.message}`);
		}
	}

	// Manual trigger method for testing
	async triggerSync(): Promise<SyncResult> {
		this.logger.log('Manual sync triggered...');
		return await this.syncFromMockServer();
	}
}
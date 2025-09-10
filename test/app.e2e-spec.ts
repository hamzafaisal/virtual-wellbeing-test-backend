import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/exceptions/global-exception.filter';
import { SuccessResponseInterceptor } from '../src/common/interceptors/success-response.interceptor';

// Ensure test DB env defaults
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.DB_HOST = process.env.DB_HOST || 'localhost';
process.env.DB_PORT = process.env.DB_PORT || '5432';
process.env.DB_USER = process.env.DB_USER || 'postgres';
process.env.DB_PASSWORD = process.env.DB_PASSWORD || 'root1234';
process.env.DB_NAME = process.env.DB_NAME || 'virtual-wellness_test';

describe('App E2E', () => {
	let app: INestApplication;

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule],
		}).compile();

		app = moduleFixture.createNestApplication();
		app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
		app.useGlobalFilters(new GlobalExceptionFilter());
		app.useGlobalInterceptors(new SuccessResponseInterceptor());
		app.setGlobalPrefix('api');
		await app.init();
	});

	afterAll(async () => {
		await app?.close();
	});

	it('should trigger sync', async () => {
		const res = await request(app.getHttpServer()).get('/api/sync');
		expect(res.status).toBe(200);
		expect(res.body.success).toBe(true);
		expect(res.body.code).toBe('SYNC_TRIGGERED');
	});

	it('should list clients', async () => {
		const res = await request(app.getHttpServer()).get('/api/clients');
		expect(res.status).toBe(200);
		expect(res.body.success).toBe(true);
		expect(res.body.data).toBeInstanceOf(Array);
		expect(res.body.data.length).toBeGreaterThanOrEqual(2);
	});

	it('should list upcoming appointments', async () => {
		const from = '2025-06-01T00:00:00Z';
		const res = await request(app.getHttpServer()).get(`/api/appointments?from=${encodeURIComponent(from)}`);
		expect(res.status).toBe(200);
		expect(res.body.success).toBe(true);
		expect(res.body.code).toBe('APPOINTMENTS_FETCHED');
		expect(res.body.data).toBeInstanceOf(Array);
		// Should include seeded items
		expect(res.body.data.length).toBeGreaterThanOrEqual(2);
	});

	it('should create an appointment', async () => {
		const res = await request(app.getHttpServer())
			.post('/api/appointments')
			.send({ clientExternalId: '1', scheduledAt: '2025-07-20T09:00:00Z' })
			.set('Content-Type', 'application/json');
		expect(res.status).toBe(201);
		expect(res.body.success).toBe(true);
		expect(res.body.code).toBe('APPOINTMENT_CREATED');
		expect(res.body.data.clientExternalId).toBe('1');
	});
});

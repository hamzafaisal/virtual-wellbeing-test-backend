import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/exceptions/global-exception.filter';
import { SuccessResponseInterceptor } from '../src/common/interceptors/success-response.interceptor';
import { TransformIdInterceptor } from '../src/common/interceptors/transform-id.interceptor';

describe('Dashboard E2E', () => {
	let app: INestApplication;

	beforeAll(async () => {
		process.env.NODE_ENV = 'test';
		const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
		app = moduleFixture.createNestApplication();
		app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
		app.useGlobalFilters(new GlobalExceptionFilter());
		app.useGlobalInterceptors(new SuccessResponseInterceptor());
		app.useGlobalInterceptors(new TransformIdInterceptor());
		app.setGlobalPrefix('api');
		await app.init();
	});

	afterAll(async () => {
		await app?.close();
	});

	it('should return dashboard summary', async () => {
		const res = await request(app.getHttpServer()).get('/api/dashboard');
		expect(res.status).toBe(200);
		expect(res.body.success).toBe(true);
		expect(res.body.code).toBe('DASHBOARD_SUMMARY');
		expect(res.body.data).toHaveProperty('cards');
		expect(res.body.data).toHaveProperty('recentClients');
		expect(res.body.data).toHaveProperty('upcomingAppointmentsList');
	});
});

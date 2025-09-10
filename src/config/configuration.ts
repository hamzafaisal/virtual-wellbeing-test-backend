import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '4000', 10),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  syncCron: process.env.SYNC_CRON ?? '*/5 * * * *',
  jwtSecret: process.env.JWT_SECRET ?? 'your-super-secret-jwt-key-change-in-production',
  mockServerUrl: process.env.MOCK_SERVER_URL ?? 'https://8c836d59-ec97-444a-b3b0-1e94820d36a8.mock.pstmn.io',
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'root1234',
    database: process.env.DB_NAME ?? 'virtual-wellness',
    url: process.env.DATABASE_URL,
  },
}));

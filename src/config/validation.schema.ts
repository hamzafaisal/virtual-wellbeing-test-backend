import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().default(4000),
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
  SYNC_CRON: Joi.string().default('*/5 * * * *'),
  JWT_SECRET: Joi.string().default('your-super-secret-jwt-key-change-in-production'),
  MOCK_SERVER_URL: Joi.string().default('https://8c836d59-ec97-444a-b3b0-1e94820d36a8.mock.pstmn.io'),

  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(5432),
  DB_USER: Joi.string().default('postgres'),
  DB_PASSWORD: Joi.string().default('root1234'),
  DB_NAME: Joi.string().default('virtual-wellness'),
  DATABASE_URL: Joi.string().optional(),
});

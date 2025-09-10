import { Module, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { validationSchema } from './config/validation.schema';
import { SequelizeModule } from '@nestjs/sequelize';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientsModule } from './features/clients/clients.module';
import { AppointmentsModule } from './features/appointments/appointments.module';
import { SyncModule } from './features/sync/sync.module';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { AuthModule } from './features/auth/auth.module';
import { SeederModule } from './database/seeders/seeder.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
    }),
    ScheduleModule.forRoot(),
    SequelizeModule.forRootAsync({
      useFactory: () => {
        if ((process.env.NODE_ENV || '').toLowerCase() === 'test') {
          return {
            dialect: 'sqlite',
            storage: ':memory:',
            autoLoadModels: true,
            synchronize: true,
            logging: false,
          } as any;
        }
        const uri = process.env.DATABASE_URL;
        if (uri && uri.length > 0) {
          return {
            dialect: 'postgres',
            uri,
            autoLoadModels: true,
            synchronize: true,
            logging: false,
          } as any;
        }
        return {
          dialect: 'postgres',
          host: process.env.DB_HOST ?? 'localhost',
          port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
          username: process.env.DB_USER ?? 'postgres',
          password: process.env.DB_PASSWORD ?? 'root1234',
          database: process.env.DB_NAME ?? 'virtual-wellness',
          autoLoadModels: true,
          synchronize: true,
          logging: false,
        } as any;
      },
    }),
    ClientsModule,
    AppointmentsModule,
    SyncModule,
    DashboardModule,
    AuthModule,
    SeederModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}

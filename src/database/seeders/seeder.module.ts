import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Client } from '../models/client.model';
import { User } from '../models/user.model';
import { ClientSeeder } from './client.seeder';
import { UserSeeder } from './user.seeder';
import { AuthModule } from '../../features/auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Client, User]),
    AuthModule,
  ],
  providers: [ClientSeeder, UserSeeder],
  exports: [ClientSeeder, UserSeeder],
})
export class SeederModule {}

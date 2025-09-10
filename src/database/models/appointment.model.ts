import { BelongsTo, Column, DataType, ForeignKey, Index, Model, Table, Unique } from 'sequelize-typescript';
import { Client } from './client.model';

export enum AppointmentStatus {
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  PENDING = 'pending'
}

@Table({ tableName: 'appointments', timestamps: true })
export class Appointment extends Model<Appointment> {
	@Unique
	@Index
	@Column({ type: DataType.STRING, allowNull: false })
	externalId!: string;

	@Index
	@Column({ type: DataType.STRING, allowNull: false })
	clientExternalId!: string;

	@ForeignKey(() => Client)
	@Column({ type: DataType.BIGINT, allowNull: true })
	clientId?: number | null;

	@Column({ type: DataType.DATE, allowNull: false })
	scheduledAt!: Date;

	@Column({ 
		type: DataType.ENUM(...Object.values(AppointmentStatus)), 
		allowNull: false, 
		defaultValue: AppointmentStatus.CONFIRMED 
	})
	status!: AppointmentStatus;

	@BelongsTo(() => Client)
	client?: Client;
}
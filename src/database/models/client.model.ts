import { Column, DataType, Index, Model, Table, Unique } from 'sequelize-typescript';

@Table({ tableName: 'clients', timestamps: true })
export class Client extends Model<Client> {
	@Unique
	@Index
	@Column({ type: DataType.STRING, allowNull: false })
	externalId!: string;

	@Column({ type: DataType.STRING, allowNull: false })
	name!: string;

	@Column({ type: DataType.STRING, allowNull: true })
	email?: string;

	@Column({ type: DataType.STRING, allowNull: true })
	phone?: string;
}

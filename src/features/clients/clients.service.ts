import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Client } from '../../database/models/client.model';
import { ClientsQueryDto } from './dto/clients-query.dto';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ResponseBuilder } from '../../common/utils/response.builder';
import { SUCCESS_CODES } from '../../common/constants/success-codes';
import { MESSAGES } from '../../common/constants/messages';

@Injectable()
export class ClientsService {
	constructor(@InjectModel(Client) private readonly clientModel: typeof Client) {}

	async findAll(query: ClientsQueryDto) {
		const { page = 1, pageSize = 10, q } = query;
		const offset = (page - 1) * pageSize;

		const whereClause = q
			? {
					[Op.or]: [
						{ name: { [Op.iLike]: `%${q}%` } },
						{ email: { [Op.iLike]: `%${q}%` } },
						{ phone: { [Op.iLike]: `%${q}%` } },
					],
			  }
			: {};

		const { count, rows } = await this.clientModel.findAndCountAll({
			where: whereClause,
			limit: pageSize,
			offset,
			order: [['createdAt', 'DESC']],
			raw: true,
			nest: true,
		});

		return ResponseBuilder.success(
			SUCCESS_CODES.CLIENTS_FETCHED,
			rows,
			{
				page,
				pageSize,
				total: count,
				totalPages: Math.ceil(count / pageSize),
			},
		);
	}

	async findOne(id: number) {
		const client = await this.clientModel.findByPk(id, {
			raw: true,
			nest: true,
		});

		if (!client) {
			throw new NotFoundException('Client not found');
		}

		return ResponseBuilder.success(
			SUCCESS_CODES.CLIENT_FETCHED,
			client,
		);
	}

	async create(createClientDto: CreateClientDto) {
		// Check if client with same email already exists
		const existingClient = await this.clientModel.findOne({
			where: { email: createClientDto.email },
		});

		if (existingClient) {
			throw new ConflictException('Client with this email already exists');
		}

		const client = await this.clientModel.create(createClientDto as any);
		
		return ResponseBuilder.success(
			SUCCESS_CODES.CLIENT_CREATED,
			client.get({ plain: true }),
		);
	}

	async update(id: number, updateClientDto: UpdateClientDto) {
		const client = await this.clientModel.findByPk(id);

		if (!client) {
			throw new NotFoundException('Client not found');
		}

		// Check if email is being updated and if it conflicts with existing client
		if (updateClientDto.email && updateClientDto.email !== client.email) {
			const existingClient = await this.clientModel.findOne({
				where: { 
					email: updateClientDto.email,
					id: { [Op.ne]: id }
				},
			});

			if (existingClient) {
				throw new ConflictException('Client with this email already exists');
			}
		}

		await client.update(updateClientDto);

		return ResponseBuilder.success(
			SUCCESS_CODES.CLIENT_UPDATED,
			client.get({ plain: true }),
		);
	}

	async remove(id: number) {
		const client = await this.clientModel.findByPk(id);

		if (!client) {
			throw new NotFoundException('Client not found');
		}

		await client.destroy();

		return ResponseBuilder.success(
			SUCCESS_CODES.CLIENT_DELETED,
			{ id },
		);
	}

	// Keep the old method for backward compatibility
	async list(q: string | undefined, page: number, pageSize: number) {
		const where: any = {};
		if (q && q.trim().length > 0) {
			where[Op.or] = [
				{ name: { [Op.iLike]: `%${q}%` } },
				{ email: { [Op.iLike]: `%${q}%` } },
				{ phone: { [Op.iLike]: `%${q}%` } },
			];
		}
		return this.clientModel.findAndCountAll({
			where,
			order: [['name', 'ASC']],
			limit: pageSize,
			offset: (page - 1) * pageSize,
			raw: true,
			nest: true,
		});
	}
}

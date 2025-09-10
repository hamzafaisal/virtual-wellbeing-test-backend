import { ClientsService } from './clients.service';
import { Client } from '../../database/models/client.model';

describe('ClientsService', () => {
	let service: ClientsService;
	const clientModelMock = {
		findAndCountAll: jest.fn(),
	} as unknown as typeof Client;

	beforeEach(() => {
		jest.clearAllMocks();
		service = new ClientsService(clientModelMock);
	});

	it('lists clients with pagination and no search', async () => {
		clientModelMock.findAndCountAll = jest.fn().mockResolvedValue({ rows: [], count: 0 });
		const res = await service.list(undefined, 1, 10);
		expect(clientModelMock.findAndCountAll).toHaveBeenCalledWith({
			where: {},
			order: [['name', 'ASC']],
			limit: 10,
			offset: 0,
		});
		expect(res).toEqual({ rows: [], count: 0 });
	});

	it('applies search filter when q is provided', async () => {
		clientModelMock.findAndCountAll = jest.fn().mockResolvedValue({ rows: [{ id: 1 }], count: 1 });
		await service.list('john', 2, 5);
		const args = (clientModelMock.findAndCountAll as jest.Mock).mock.calls[0][0];
		expect(args.limit).toBe(5);
		expect(args.offset).toBe(5); // (page-1)*pageSize
		expect(args.where).toBeDefined();
	});
});

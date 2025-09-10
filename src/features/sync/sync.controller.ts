import { Controller, Get, Post } from '@nestjs/common';
import { SyncService } from './sync.service';
import { SUCCESS_CODES } from '../../common/constants/success-codes';
import { SyncResult } from './interfaces/sync.interface';

@Controller('sync')
export class SyncController {
	constructor(private readonly syncService: SyncService) {}

	@Get()
	async triggerGet(): Promise<{ code: string; data: SyncResult }> {
		const result = await this.syncService.triggerSync();
		return { code: SUCCESS_CODES.SYNC_TRIGGERED, data: result };
	}

	@Post()
	async trigger(): Promise<{ code: string; data: SyncResult }> {
		const result = await this.syncService.triggerSync();
		return { code: SUCCESS_CODES.SYNC_TRIGGERED, data: result };
	}
}

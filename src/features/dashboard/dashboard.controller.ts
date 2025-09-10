import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SUCCESS_CODES } from '../../common/constants/success-codes';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
	constructor(private readonly dashboardService: DashboardService) {}

	@Get()
	async summary() {
		const data = await this.dashboardService.getSummary();
		return { code: SUCCESS_CODES.DASHBOARD_SUMMARY, data };
	}
}

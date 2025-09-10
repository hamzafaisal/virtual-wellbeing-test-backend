import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Client } from '../../database/models/client.model';
import { Appointment } from '../../database/models/appointment.model';
import { Op, col, fn, literal, where } from 'sequelize';

@Injectable()
export class DashboardService {
	constructor(
		@InjectModel(Client) private readonly clientModel: typeof Client,
		@InjectModel(Appointment) private readonly appointmentModel: typeof Appointment,
	) {}

	async getSummary() {
		const now = new Date();
		const startOfWeek = new Date(now);
		startOfWeek.setUTCDate(now.getUTCDate() - now.getUTCDay());
		startOfWeek.setUTCHours(0, 0, 0, 0);
		const endOfWeek = new Date(startOfWeek);
		endOfWeek.setUTCDate(startOfWeek.getUTCDate() + 7);

		const [totalClients, upcomingAppointments, weekAppointments] = await Promise.all([
			this.clientModel.count(),
			this.appointmentModel.count({ where: { scheduledAt: { [Op.gte]: now } } }),
			this.appointmentModel.count({ where: { scheduledAt: { [Op.gte]: startOfWeek, [Op.lt]: endOfWeek } } }),
		]);

		const recentClients = await this.clientModel.findAll({
			order: [['createdAt', 'DESC']],
			limit: 5,
			raw: true,
		});

		const upcomingList = await this.appointmentModel.findAll({
			where: { scheduledAt: { [Op.gte]: now } },
			order: [['scheduledAt', 'ASC']],
			limit: 5,
			raw: true,
			nest: true,
			include: [{ model: Client }],
		});

		// Active clients heuristic: clients having appointment in last 14 days
		const twoWeeksAgo = new Date(now);
		twoWeeksAgo.setUTCDate(now.getUTCDate() - 14);
		const activeClients = await this.appointmentModel.count({
			where: { scheduledAt: { [Op.gte]: twoWeeksAgo, [Op.lte]: now } },
			distinct: true,
			col: 'clientId',
		});

		return {
			cards: {
				totalClients,
				upcomingAppointments,
				thisWeek: weekAppointments,
				activeClients,
			},
			recentClients,
			upcomingAppointmentsList: upcomingList,
		};
	}
}

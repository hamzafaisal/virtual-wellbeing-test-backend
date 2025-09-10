import { ApiResponse } from '../dto/api-response.dto';
import { MESSAGES } from '../constants/messages';

export class ResponseBuilder<T = unknown> {
	static success<T>(code: string, data?: T, meta?: Record<string, unknown>, traceId?: string): ApiResponse<T> {
		return {
			success: true,
			code,
			message: (MESSAGES as any)[code] ?? code,
			data,
			meta,
			traceId,
		};
	}

	static error(code: string, message?: string, meta?: Record<string, unknown>, traceId?: string): ApiResponse<null> {
		return {
			success: false,
			code,
			message: message ?? (MESSAGES as any)[code] ?? code,
			meta,
			traceId,
		};
	}
}

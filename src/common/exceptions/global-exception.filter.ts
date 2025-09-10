import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { ResponseBuilder } from '../utils/response.builder';
import { ERROR_CODES } from '../constants/error-codes';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
	catch(exception: unknown, host: ArgumentsHost) {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		const request = ctx.getRequest<Request>();
		const traceId = request.headers['x-trace-id'] as string | undefined;

		let status = HttpStatus.INTERNAL_SERVER_ERROR;
		let code = ERROR_CODES.UNKNOWN_ERROR;
		let message: string | undefined = undefined;
		let meta: Record<string, unknown> | undefined = undefined;

		if (exception instanceof HttpException) {
			status = exception.getStatus();
			const res = exception.getResponse();
			if (typeof res === 'object' && res !== null) {
				const anyRes = res as any;
				message = anyRes.message ?? anyRes.error;
				code = anyRes.code ?? (status === 400 ? ERROR_CODES.VALIDATION_ERROR : code);
			}
			if (!message) message = exception.message;
		} else if (exception && typeof exception === 'object') {
			const anyEx = exception as any;
			message = anyEx.message ?? message;
			if (anyEx.code && typeof anyEx.code === 'string') code = anyEx.code;
			if (anyEx.status && Number.isInteger(anyEx.status)) status = anyEx.status;
			meta = anyEx.meta ?? meta;
		}

		response.status(status).json(ResponseBuilder.error(code, message, meta, traceId));
	}
}

import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { ResponseBuilder } from '../utils/response.builder';

function serializeData(input: any): any {
	if (Array.isArray(input)) return input.map(serializeData);
	if (input && typeof input === 'object') {
		if (typeof (input as any).toJSON === 'function') {
			return (input as any).toJSON();
		}
	}
	return input;
}

@Injectable()
export class SuccessResponseInterceptor implements NestInterceptor {
	intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
		const http = context.switchToHttp();
		const request = http.getRequest<Request>() as any;
		const traceId = request?.headers?.['x-trace-id'] as string | undefined;

		return next.handle().pipe(
			map((value) => {
				if (value && typeof value === 'object' && 'code' in value) {
					const data = 'data' in value ? serializeData((value as any).data) : undefined;
					return ResponseBuilder.success((value as any).code, data, (value as any).meta, traceId);
				}
				return value;
			}),
		);
	}
}

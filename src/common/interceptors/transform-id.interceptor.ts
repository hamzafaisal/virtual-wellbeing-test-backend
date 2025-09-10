import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

function coerceBigIntFields(obj: any): any {
	if (obj instanceof Date) {
		return obj.toISOString();
	}
	if (Array.isArray(obj)) return obj.map(coerceBigIntFields);
	if (obj && typeof obj === 'object') {
		const out: any = Array.isArray(obj) ? [] : {};
		for (const [k, v] of Object.entries(obj)) {
			if ((k === 'id' || k === 'clientId') && (typeof v === 'string' || typeof v === 'bigint')) {
				const n = Number(v as any);
				out[k] = Number.isFinite(n) ? n : v;
			} else if (v instanceof Date) {
				out[k] = v.toISOString();
			} else if (Array.isArray(v) || (v && typeof v === 'object')) {
				out[k] = coerceBigIntFields(v);
			} else {
				out[k] = v;
			}
		}
		return out;
	}
	return obj;
}

@Injectable()
export class TransformIdInterceptor implements NestInterceptor {
	intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
		return next.handle().pipe(
			map((payload) => {
				if (payload && typeof payload === 'object' && 'data' in payload) {
					return { ...payload, data: coerceBigIntFields((payload as any).data) };
				}
				return payload;
			}),
		);
	}
}

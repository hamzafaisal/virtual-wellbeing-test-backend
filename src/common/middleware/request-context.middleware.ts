import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
	use(req: Request, _res: Response, next: NextFunction) {
		if (!req.headers['x-trace-id']) {
			req.headers['x-trace-id'] = randomUUID();
		}
		next();
	}
}

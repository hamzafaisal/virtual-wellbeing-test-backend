import { ResponseBuilder } from '../src/common/utils/response.builder';

describe('ResponseBuilder', () => {
	it('should build a success response with data and meta', () => {
		const res = ResponseBuilder.success('CLIENTS_FETCHED', [{ id: 1 }], { page: 1 }, 'trace');
		expect(res.success).toBe(true);
		expect(res.code).toBe('CLIENTS_FETCHED');
		expect(res.message).toBeDefined();
		expect(res.data).toEqual([{ id: 1 }]);
		expect(res.meta).toEqual({ page: 1 });
		expect(res.traceId).toBe('trace');
	});

	it('should build an error response with message', () => {
		const res = ResponseBuilder.error('VALIDATION_ERROR', 'Bad');
		expect(res.success).toBe(false);
		expect(res.code).toBe('VALIDATION_ERROR');
		expect(res.message).toBe('Bad');
	});
});

export interface ApiResponse<T = unknown> {
	success: boolean;
	code: string;
	message: string;
	data?: T;
	meta?: Record<string, unknown>;
	traceId?: string;
}

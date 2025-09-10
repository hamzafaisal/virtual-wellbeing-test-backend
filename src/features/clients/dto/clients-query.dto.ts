import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ClientsQueryDto extends PaginationQueryDto {
	@IsOptional()
	@IsString()
	q?: string;
}

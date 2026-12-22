import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsMongoId, ValidateIf } from 'class-validator';
import { CreateTaskDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['createdBy'] as const),
  { skipNullProperties: false },
) {
  @ValidateIf((_, value) => value !== undefined)
  @IsMongoId()
  actorId?: string;
}

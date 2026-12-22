import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional, Matches, ValidateIf } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['password'] as const),
  { skipNullProperties: false },
) {
  @IsOptional()
  @Matches(/^[a-zA-Z0-9_]{1,15}$/)
  declare twitter?: string | null;

  @IsOptional()
  @Matches(/^[a-zA-Z0-9_.]{1,30}$/)
  declare instagram?: string | null;

  @IsOptional()
  @Matches(/^[a-zA-Z0-9-]{3,100}$/)
  declare linkedin?: string | null;

  @ValidateIf((_, v) => v !== undefined)
  @IsBoolean()
  declare notifyNewTasks?: boolean;

  @ValidateIf((_, v) => v !== undefined)
  @IsBoolean()
  declare notifyNewMembers?: boolean;

  @ValidateIf((_, v) => v !== undefined)
  @IsBoolean()
  declare notifyWeeklyReports?: boolean;
}

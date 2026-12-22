import {
  ArrayMinSize,
  ArrayMaxSize,
  MaxLength,
  ValidateIf,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Priority, TaskStatus } from '../task.enums';

const dateTime =
  /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/;

export class CreateTaskDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  title: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(4000)
  description: string;

  @IsEnum(TaskStatus)
  status: TaskStatus;

  @IsEnum(Priority)
  priority: Priority;

  @ValidateIf((_, v) => v !== undefined)
  @IsNumber()
  @Min(0)
  @Max(100)
  progress?: number;

  @IsMongoId()
  createdBy: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ArrayUnique()
  @IsMongoId({ each: true })
  participants: string[];

  @Matches(dateTime)
  @IsDateString({ strict: true })
  startDate: string;

  @Matches(dateTime)
  @IsDateString({ strict: true })
  endDate: string;
}

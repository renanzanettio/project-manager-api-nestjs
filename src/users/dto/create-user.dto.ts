import {
  IsEmail,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(60)
  firstName: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  lastName: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(100)
  jobPosition: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @ValidateIf((_, value) => value !== undefined)
  @Matches(/^[a-zA-Z0-9_]{3,32}$/)
  username?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/\S/)
  @Length(12, 128)
  password?: string;
}

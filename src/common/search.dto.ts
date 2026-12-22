import { IsString, MaxLength, ValidateIf } from 'class-validator';

export class SearchDto {
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(80)
  q?: string;
}

export function searchText(q: string) {
  const text = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(text, 'i');
}

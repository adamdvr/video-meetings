import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

export const trimName = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateNameDto {
  @Transform(trimName)
  @ValidateIf((dto: UpdateNameDto) => dto.name !== null)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string | null;
}

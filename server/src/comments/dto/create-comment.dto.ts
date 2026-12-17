import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateCommentDto {
  @IsInt()
  recipeId!: number;

  @IsOptional()
  @IsInt()
  parentId?: number;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Please add your name (at least 2 characters).' })
  @MaxLength(60, { message: 'Names can be up to 60 characters.' })
  name!: string;

  @Transform(trim)
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  @MaxLength(255)
  email!: string;

  @Transform(trim)
  @IsString()
  @MinLength(3, { message: 'Your note is a little short. Add a few more words.' })
  @MaxLength(1000, { message: 'Notes can be up to 1,000 characters.' })
  content!: string;
}

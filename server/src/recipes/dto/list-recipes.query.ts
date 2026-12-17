import { Difficulty } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQuery } from '../../common/pagination';

export const RECIPE_SORTS = ['latest', 'popular', 'top', 'quickest', 'cheapest'] as const;
export type RecipeSort = (typeof RECIPE_SORTS)[number];

export class ListRecipesQuery extends PaginationQuery {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  cuisine?: string;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  maxMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0.5)
  maxCost?: number;

  @IsOptional()
  @IsIn(RECIPE_SORTS)
  sort: RecipeSort = 'latest';
}

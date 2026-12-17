import { Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ListRecipesQuery } from './dto/list-recipes.query';
import { RecipesService } from './recipes.service';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipes: RecipesService) {}

  @Get()
  list(@Query() query: ListRecipesQuery) {
    return this.recipes.list(query);
  }

  @Get('featured')
  featured() {
    return this.recipes.featured();
  }

  @Get('trending')
  trending() {
    return this.recipes.trending();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.recipes.findBySlug(slug);
  }

  @Get(':slug/related')
  related(@Param('slug') slug: string) {
    return this.recipes.related(slug);
  }

  @Post(':slug/views')
  @HttpCode(200)
  recordView(@Param('slug') slug: string) {
    return this.recipes.recordView(slug);
  }
}

import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { paginate, PaginationQuery } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';

class PairingsQuery {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  ingredients?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  exclude?: string;
}

const ids = (value?: string) =>
  (value ?? '')
    .split(',')
    .map((v) => Number(v))
    .filter((v) => Number.isInteger(v) && v > 0)
    .slice(0, 200);

class ListIngredientsQuery extends PaginationQuery {
  @IsOptional()
  @IsString()
  aisle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;
}

@Controller()
export class ShopController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('aisles')
  async aisles() {
    const groups = await this.prisma.ingredient.groupBy({
      by: ['aisle'],
      where: { purchasable: true },
      _count: { _all: true },
      orderBy: { aisle: 'asc' },
    });
    const covers = await this.prisma.$queryRaw<{ aisle: string; image: string }[]>`
      SELECT DISTINCT ON (i.aisle) i.aisle, i.image
      FROM "Ingredient" i
      JOIN "RecipeIngredient" r ON r."ingredientId" = i.id
      WHERE i.purchasable
      GROUP BY i.id
      ORDER BY i.aisle, COUNT(r.id) DESC
    `;
    const coverFor = new Map(covers.map((c) => [c.aisle, c.image]));
    return groups.map((g) => ({ name: g.aisle, ingredientCount: g._count._all, image: coverFor.get(g.aisle) ?? null }));
  }

  @Get('ingredients')
  async ingredients(@Query() query: ListIngredientsQuery) {
    const where: Prisma.IngredientWhereInput = { purchasable: true };
    if (query.aisle) where.aisle = query.aisle;
    if (query.q?.trim()) where.name = { contains: query.q.trim(), mode: 'insensitive' };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.ingredient.findMany({
        where,
        include: {
          products: { select: { price: true }, orderBy: { price: 'asc' } },
          _count: { select: { recipeLines: true } },
        },
        orderBy: [{ recipeLines: { _count: 'desc' } }, { name: 'asc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.ingredient.count({ where }),
    ]);

    const items = rows.map(({ products, _count, ...ingredient }) => ({
      ...ingredient,
      productCount: products.length,
      fromPrice: products[0]?.price ?? null,
      recipeCount: _count.recipeLines,
    }));
    return paginate(items, total, query);
  }

  /** Recipes that share the most shoppable ingredients with a basket, with the lines needed to price them. */
  @Get('pairings')
  async pairings(@Query() query: PairingsQuery) {
    const ingredientIds = ids(query.ingredients);
    if (!ingredientIds.length) return [];
    const exclude = (query.exclude ?? '').split(',').filter(Boolean).slice(0, 100);

    const ranked = await this.prisma.$queryRaw<{ id: number; overlap: bigint }[]>`
      SELECT r.id, COUNT(DISTINCT ri."ingredientId") AS overlap
      FROM "RecipeIngredient" ri
      JOIN "Recipe" r ON r.id = ri."recipeId"
      JOIN "Ingredient" i ON i.id = ri."ingredientId"
      WHERE ri."ingredientId" = ANY(${ingredientIds}::int[])
        AND NOT i.staple
        AND NOT (r.slug = ANY(${exclude}::text[]))
      GROUP BY r.id
      ORDER BY overlap DESC, MAX(r.views) DESC
      LIMIT 12
    `;
    if (!ranked.length) return [];

    const recipes = await this.prisma.recipe.findMany({
      where: { id: { in: ranked.map((r) => r.id) } },
      select: {
        id: true,
        slug: true,
        title: true,
        image: true,
        servings: true,
        totalMinutes: true,
        costPerServing: true,
        ingredients: {
          select: {
            amount: true,
            ingredient: {
              select: { id: true, name: true, slug: true, image: true, aisle: true, unit: true, staple: true, purchasable: true },
            },
            cookProduct: true,
          },
        },
      },
    });
    const order = new Map(ranked.map((r, index) => [r.id, index]));
    return recipes
      .sort((a, b) => order.get(a.id)! - order.get(b.id)!)
      .map(({ ingredients, ...recipe }) => ({
        ...recipe,
        lines: ingredients
          .filter((l) => l.ingredient.purchasable && !l.ingredient.staple && l.cookProduct)
          .map((l) => ({ amount: l.amount, ingredient: l.ingredient, product: l.cookProduct! })),
      }));
  }

  @Get('ingredients/:slug')
  async ingredient(@Param('slug') slug: string) {
    const ingredient = await this.prisma.ingredient.findUnique({
      where: { slug },
      include: {
        products: { orderBy: { price: 'asc' } },
        _count: { select: { recipeLines: true } },
      },
    });
    if (!ingredient) throw new NotFoundException('Ingredient not found');

    const recipes = await this.prisma.recipe.findMany({
      where: { ingredients: { some: { ingredientId: ingredient.id } } },
      select: { slug: true, title: true, image: true, totalMinutes: true, costPerServing: true },
      orderBy: { views: 'desc' },
      take: 6,
    });

    const { _count, ...rest } = ingredient;
    return { ...rest, recipeCount: _count.recipeLines, recipes };
  }
}

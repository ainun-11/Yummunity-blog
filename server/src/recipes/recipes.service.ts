import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginate } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { ListRecipesQuery, RecipeSort } from './dto/list-recipes.query';

export const recipeCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  image: true,
  cuisine: true,
  totalMinutes: true,
  difficulty: true,
  rating: true,
  ratingCount: true,
  views: true,
  basketPrice: true,
  costPerServing: true,
  servings: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
  author: { select: { name: true, slug: true } },
} satisfies Prisma.RecipeSelect;

const orderBy: Record<RecipeSort, Prisma.RecipeOrderByWithRelationInput[]> = {
  latest: [{ publishedAt: 'desc' }],
  popular: [{ views: 'desc' }],
  top: [{ rating: 'desc' }, { ratingCount: 'desc' }],
  quickest: [{ totalMinutes: 'asc' }, { rating: 'desc' }],
  cheapest: [{ costPerServing: 'asc' }, { rating: 'desc' }],
};

@Injectable()
export class RecipesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListRecipesQuery) {
    const where: Prisma.RecipeWhereInput = {};
    const q = query.q?.trim();

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { cuisine: { contains: q, mode: 'insensitive' } },
        { category: { name: { contains: q, mode: 'insensitive' } } },
        { tags: { has: q[0].toUpperCase() + q.slice(1).toLowerCase() } },
      ];
    }
    if (query.category) where.category = { slug: query.category };
    if (query.cuisine) where.cuisine = { equals: query.cuisine, mode: 'insensitive' };
    if (query.author) where.author = { slug: query.author };
    if (query.difficulty) where.difficulty = query.difficulty;
    if (query.maxMinutes) where.totalMinutes = { lte: query.maxMinutes };
    if (query.maxCost) where.costPerServing = { lte: query.maxCost };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.recipe.findMany({
        where,
        select: recipeCardSelect,
        orderBy: [...orderBy[query.sort], { id: 'desc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.recipe.count({ where }),
    ]);

    return paginate(items, total, query);
  }

  featured(limit = 7) {
    return this.prisma.recipe.findMany({
      where: { featured: true },
      select: recipeCardSelect,
      orderBy: { publishedAt: 'desc' },
      take: limit,
    });
  }

  trending(limit = 6) {
    return this.prisma.recipe.findMany({
      select: recipeCardSelect,
      orderBy: [{ views: 'desc' }, { id: 'asc' }],
      take: limit,
    });
  }

  async findBySlug(slug: string) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { slug },
      include: {
        category: true,
        author: { include: { _count: { select: { recipes: true } } } },
        _count: { select: { comments: true } },
        ingredients: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            label: true,
            measure: true,
            amount: true,
            cookProductId: true,
            ingredient: {
              select: {
                id: true,
                name: true,
                slug: true,
                image: true,
                aisle: true,
                unit: true,
                staple: true,
                purchasable: true,
                products: { orderBy: { price: 'asc' } },
              },
            },
          },
        },
      },
    });
    if (!recipe) throw new NotFoundException('Recipe not found');
    return recipe;
  }

  async related(slug: string, limit = 4) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { slug },
      select: { id: true, categoryId: true, cuisine: true },
    });
    if (!recipe) throw new NotFoundException('Recipe not found');

    return this.prisma.recipe.findMany({
      where: {
        id: { not: recipe.id },
        OR: [{ categoryId: recipe.categoryId }, { cuisine: recipe.cuisine }],
      },
      select: recipeCardSelect,
      orderBy: [{ rating: 'desc' }, { views: 'desc' }],
      take: limit,
    });
  }

  async recordView(slug: string) {
    const { views } = await this.prisma.recipe.update({
      where: { slug },
      data: { views: { increment: 1 } },
      select: { views: true },
    });
    return { views };
  }
}

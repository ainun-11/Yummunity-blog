import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller()
export class CategoriesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('categories')
  async categories() {
    const categories = await this.prisma.category.findMany({
      include: { _count: { select: { recipes: true } } },
    });
    return categories
      .map(({ _count, ...category }) => ({ ...category, recipeCount: _count.recipes }))
      .sort((a, b) => b.recipeCount - a.recipeCount);
  }

  @Get('cuisines')
  async cuisines() {
    const [groups, covers] = await Promise.all([
      this.prisma.recipe.groupBy({
        by: ['cuisine'],
        _count: { _all: true },
        orderBy: { _count: { cuisine: 'desc' } },
      }),
      this.prisma.$queryRaw<{ cuisine: string; image: string }[]>`
        SELECT DISTINCT ON (cuisine) cuisine, image
        FROM "Recipe"
        ORDER BY cuisine, views DESC
      `,
    ]);
    const coverFor = new Map(covers.map((c) => [c.cuisine, c.image]));
    return groups.map((g) => ({
      name: g.cuisine,
      recipeCount: g._count._all,
      image: coverFor.get(g.cuisine) ?? null,
    }));
  }
}

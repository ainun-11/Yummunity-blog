import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { paginate, PaginationQuery } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';

@Controller('authors')
export class AuthorsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Query() query: PaginationQuery) {
    const [authors, total] = await this.prisma.$transaction([
      this.prisma.author.findMany({
        include: {
          _count: { select: { recipes: true } },
          recipes: {
            select: { slug: true, title: true, image: true },
            orderBy: { views: 'desc' },
            take: 3,
          },
        },
        orderBy: [{ recipes: { _count: 'desc' } }, { name: 'asc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.author.count(),
    ]);

    const items = authors.map(({ _count, recipes, ...author }) => ({
      ...author,
      recipeCount: _count.recipes,
      topRecipes: recipes,
    }));
    return paginate(items, total, query);
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    const author = await this.prisma.author.findUnique({ where: { slug } });
    if (!author) throw new NotFoundException('Author not found');

    const [totals, cuisines] = await Promise.all([
      this.prisma.recipe.aggregate({
        where: { authorId: author.id },
        _count: { _all: true },
        _sum: { views: true },
        _avg: { rating: true },
      }),
      this.prisma.recipe.groupBy({
        by: ['cuisine'],
        where: { authorId: author.id },
        _count: { _all: true },
        orderBy: { _count: { cuisine: 'desc' } },
        take: 4,
      }),
    ]);

    return {
      ...author,
      recipeCount: totals._count._all,
      totalViews: totals._sum.views ?? 0,
      averageRating: Number((totals._avg.rating ?? 0).toFixed(2)),
      topCuisines: cuisines.map((c) => c.cuisine),
    };
  }
}

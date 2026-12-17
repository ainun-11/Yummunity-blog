import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Get('stats')
  async stats() {
    const [recipes, authors, comments, cuisines, ingredients, products, brands] = await Promise.all([
      this.prisma.recipe.count(),
      this.prisma.author.count(),
      this.prisma.comment.count(),
      this.prisma.recipe.groupBy({ by: ['cuisine'] }),
      this.prisma.ingredient.count({ where: { purchasable: true } }),
      this.prisma.product.count(),
      this.prisma.product.groupBy({ by: ['brand'] }),
    ]);
    return { recipes, authors, comments, cuisines: cuisines.length, ingredients, products, brands: brands.length };
  }
}

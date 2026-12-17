import {
  BadRequestException,
  Body,
  Controller,
  Get,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

const publicFields = {
  id: true,
  name: true,
  content: true,
  createdAt: true,
  parentId: true,
} as const;

type PublicComment = {
  id: number;
  name: string;
  content: string;
  createdAt: Date;
  parentId: number | null;
};
type CommentNode = PublicComment & { replies: CommentNode[] };

@Controller('comments')
export class CommentsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Query('recipeId', ParseIntPipe) recipeId: number) {
    const comments = await this.prisma.comment.findMany({
      where: { recipeId },
      select: publicFields,
      orderBy: { createdAt: 'asc' },
    });

    const nodes = new Map<number, CommentNode>();
    comments.forEach((c) => nodes.set(c.id, { ...c, replies: [] }));

    const roots: CommentNode[] = [];
    nodes.forEach((node) => {
      const parent = node.parentId ? nodes.get(node.parentId) : undefined;
      if (parent) parent.replies.push(node);
      else roots.push(node);
    });

    return roots.reverse();
  }

  @Post()
  async create(@Body() body: CreateCommentDto) {
    if (body.parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: body.parentId },
        select: { recipeId: true },
      });
      if (!parent || parent.recipeId !== body.recipeId) {
        throw new BadRequestException('Reply target does not belong to this recipe');
      }
    }

    const comment = await this.prisma.comment.create({
      data: body,
      select: publicFields,
    });
    return { ...comment, replies: [] };
  }
}

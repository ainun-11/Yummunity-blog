import { createAvatar } from '@dicebear/core';
import * as notionists from '@dicebear/notionists';

const BACKGROUNDS = ['efd9c2', 'e4dac9', 'dfe6d6', 'f3dfb3', 'ecd2c8', 'd9e1e4'];

export async function GET(_request: Request, { params }: { params: Promise<{ seed: string }> }) {
  const { seed } = await params;
  const svg = createAvatar(notionists, {
    seed: decodeURIComponent(seed).slice(0, 80),
    backgroundColor: BACKGROUNDS,
    backgroundType: ['solid'],
    scale: 110,
    translateY: 4,
  }).toString();

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

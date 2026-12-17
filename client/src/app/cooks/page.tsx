import type { Metadata } from 'next';
import { AuthorCard } from '@/components/author/author-card';
import { Container } from '@/components/ui/container';
import { Pagination } from '@/components/ui/pagination';
import { Reveal } from '@/components/ui/reveal';
import { api } from '@/lib/api';

export const metadata: Metadata = { title: 'Our cooks' };

export default async function CooksPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const authors = await api.authors({ page, limit: 24 });

  return (
    <Container className="pt-10 lg:pt-16">
      <header className="grid gap-8 border-b border-line pb-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="eyebrow text-tomato">The cooks</p>
          <h1 className="font-display mt-5 text-[clamp(3rem,7vw,6rem)] leading-[0.92]">
            The people behind <em>every plate</em>
          </h1>
        </div>
        <p className="self-end text-lg text-ink-2 lg:col-span-4">
          {authors.total} cooks from kitchens all over the world. Some cook for a living, most cook for the people they love. All of them test before they post.
        </p>
      </header>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {authors.items.map((author, index) => (
          <Reveal key={author.id} delay={(index % 4) * 0.04}>
            <AuthorCard author={author} />
          </Reveal>
        ))}
      </div>

      <Pagination page={authors.page} pageCount={authors.pageCount} href={(p) => (p > 1 ? `/cooks?page=${p}` : '/cooks')} />
    </Container>
  );
}

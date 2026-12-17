import { CalendarDays, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RecipeGrid } from '@/components/recipe/recipe-card';
import { Avatar } from '@/components/ui/avatar';
import { Container } from '@/components/ui/container';
import { Pagination } from '@/components/ui/pagination';
import { api, toSearch } from '@/lib/api';
import { formatCompact } from '@/lib/format';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string; sort?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await api.author((await params).slug);
  return author ? { title: author.name, description: author.bio } : { title: 'Cook not found' };
}

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'latest', label: 'Newest' },
  { value: 'top', label: 'Top rated' },
];

export default async function CookPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number(query.page) || 1);
  const sort = SORTS.some((s) => s.value === query.sort) ? query.sort! : 'popular';

  const author = await api.author(slug);
  if (!author) notFound();
  const recipes = await api.recipes({ author: slug, page, sort, limit: 12 });
  const joined = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(author.joinedAt));

  return (
    <>
      <div className="border-b border-line bg-paper-2/50">
        <Container className="grid gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start lg:col-span-8">
            <Avatar seed={author.slug} size={160} className="size-32 ring-8 ring-paper sm:size-40" />
            <div>
              <nav aria-label="Breadcrumb" className="eyebrow text-ink-3">
                <Link href="/cooks" className="hover:text-ink">
                  Cooks
                </Link>{' '}
                / {author.role}
              </nav>
              <h1 className="font-display mt-4 text-[clamp(3rem,6vw,5.25rem)] leading-[0.92]">{author.name}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2">{author.bio}</p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-3">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" /> {author.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" /> Cooking with us since {joined}
                </span>
              </div>
              {author.topCuisines.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {author.topCuisines.map((cuisine) => (
                    <Link
                      key={cuisine}
                      href={`/recipes?cuisine=${encodeURIComponent(cuisine)}`}
                      className="press rounded-full border border-line bg-card px-3.5 py-1.5 text-sm text-ink-2 hover:border-ink/40 hover:text-ink"
                    >
                      {cuisine}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-px self-end overflow-hidden rounded-2xl border border-line bg-line lg:col-span-4 lg:grid-cols-1">
            {[
              { label: 'Recipes', value: String(author.recipeCount) },
              { label: 'Total views', value: formatCompact(author.totalViews) },
              { label: 'Average rating', value: author.averageRating.toFixed(1) },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-2 bg-card p-5 lg:flex-row lg:items-baseline lg:justify-between">
                <dt className="eyebrow text-ink-3">{stat.label}</dt>
                <dd className="font-display text-4xl tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>

      <Container className="pt-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-5xl">Recipes by {author.name.split(' ')[0]}</h2>
          <div className="flex gap-1 rounded-full bg-paper-2 p-1">
            {SORTS.map((option) => (
              <Link
                key={option.value}
                href={`/cooks/${slug}${toSearch({ sort: option.value === 'popular' ? undefined : option.value })}`}
                scroll={false}
                aria-current={sort === option.value ? 'true' : undefined}
                className={`press rounded-full px-4 py-2 text-sm transition-colors ${sort === option.value ? 'bg-card text-ink shadow-sm' : 'text-ink-2 hover:text-ink'}`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>
        <RecipeGrid recipes={recipes.items} className="mt-10" />
        <Pagination
          page={recipes.page}
          pageCount={recipes.pageCount}
          href={(p) => `/cooks/${slug}${toSearch({ sort: sort === 'popular' ? undefined : sort, page: p > 1 ? p : undefined })}`}
        />
      </Container>
    </>
  );
}

import { ArrowDown, ArrowUpRight, MessageCircle, Play, ShoppingBag } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Comments } from '@/components/recipe/comments';
import { IngredientsPanel } from '@/components/recipe/ingredients-panel';
import { MethodSteps } from '@/components/recipe/method-steps';
import { Rating } from '@/components/recipe/rating';
import { RecipeActions } from '@/components/recipe/recipe-actions';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { ServingsProvider } from '@/components/recipe/servings';
import { RecipeShop } from '@/components/shop/recipe-shop';
import { Avatar } from '@/components/ui/avatar';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/ui/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { api } from '@/lib/api';
import { difficultyLabel, formatCompact, formatDate, formatMinutes, formatPrice } from '@/lib/format';
import { firstName, quote, shoppable } from '@/lib/shop';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const recipe = await api.recipe((await params).slug);
  if (!recipe) return { title: 'Recipe not found' };
  return {
    title: recipe.title,
    description: recipe.excerpt,
    openGraph: { title: recipe.title, description: recipe.excerpt, images: [recipe.image] },
  };
}

export default async function RecipePage({ params }: { params: Params }) {
  const { slug } = await params;
  const recipe = await api.recipe(slug);
  if (!recipe) notFound();

  const [related, comments] = await Promise.all([api.related(slug), api.comments(recipe.id)]);

  const fromPrice = quote(recipe.ingredients, 'value');
  const itemCount = shoppable(recipe.ingredients).filter((l) => !l.ingredient.staple).length;
  const cook = firstName(recipe.author.name);

  const facts = [
    { label: 'Prep', value: formatMinutes(recipe.prepMinutes) },
    { label: 'Cook', value: formatMinutes(recipe.cookMinutes) },
    { label: 'Total', value: formatMinutes(recipe.totalMinutes) },
    { label: 'Serves', value: String(recipe.servings) },
    { label: 'Level', value: difficultyLabel[recipe.difficulty] },
  ];

  return (
    <article>
      <Container className="pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="eyebrow flex flex-wrap items-center gap-2 text-ink-3">
          <Link href="/recipes" className="hover:text-ink">
            Recipes
          </Link>
          <span aria-hidden>/</span>
          <Link href={`/recipes?category=${recipe.category.slug}`} className="hover:text-ink">
            {recipe.category.name}
          </Link>
          <span aria-hidden>/</span>
          <Link href={`/recipes?cuisine=${encodeURIComponent(recipe.cuisine)}`} className="hover:text-ink">
            {recipe.cuisine}
          </Link>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-6 lg:py-4">
            <Reveal>
              <h1 className="font-display text-[clamp(3rem,6.4vw,5.75rem)] leading-[0.92] tracking-[-0.015em]">{recipe.title}</h1>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="mt-6 max-w-xl text-xl leading-relaxed text-ink-2">{recipe.excerpt}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href={`/cooks/${recipe.author.slug}`} className="group flex items-center gap-3">
                  <Avatar seed={recipe.author.slug} size={44} className="size-11" />
                  <span>
                    <span className="block font-medium">
                      <span className="link-underline">{recipe.author.name}</span>
                    </span>
                    <span className="block text-sm text-ink-3">{recipe.author.role}</span>
                  </span>
                </Link>
                <span className="hidden h-8 w-px bg-line sm:block" />
                <div className="text-sm">
                  <Rating value={recipe.rating} count={recipe.ratingCount} />
                  <p className="mt-0.5 text-ink-3">
                    {formatCompact(recipe.views)} views · {formatDate(recipe.publishedAt)}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <dl className="mt-10 grid grid-cols-6 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">
                {facts.map((fact, index) => (
                  <div key={fact.label} className={`bg-paper px-4 py-4 sm:col-span-1 ${index < 3 ? 'col-span-2' : 'col-span-3'}`}>
                    <dt className="eyebrow text-ink-3">{fact.label}</dt>
                    <dd className="mt-2 font-medium">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#shop"
                className="group press mt-6 flex items-center gap-4 rounded-2xl bg-ink p-2 pr-5 text-paper shadow-lift transition-colors hover:bg-ink-2"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-tomato">
                  <ShoppingBag className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">Get everything for this recipe</span>
                  <span className="block text-sm text-paper/60">
                    {itemCount} ingredients from {formatPrice(fromPrice)} · about {formatPrice(recipe.costPerServing)} a serving
                  </span>
                </span>
                <ArrowDown className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
              <div className="mt-5">
                <RecipeActions slug={recipe.slug} title={recipe.title} />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.05} className="lg:col-span-6">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-paper-2 shadow-float">
              <Image src={recipe.image} alt={recipe.title} fill priority sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </Container>

      <ServingsProvider servings={recipe.servings}>
      <Container className="no-print mt-20 lg:mt-28">
        <RecipeShop recipe={{ slug: recipe.slug, title: recipe.title, image: recipe.image }} cook={cook} lines={recipe.ingredients} />
      </Container>

      <Container className="mt-24 grid gap-14 lg:grid-cols-12 lg:gap-14">
        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-24">
            <IngredientsPanel lines={recipe.ingredients} />
          </div>
        </aside>

        <div className="lg:col-span-7 xl:col-span-8">
          <MethodSteps steps={recipe.steps} />

          <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-line pt-8">
            {recipe.tags.map((tag) => (
              <Link
                key={tag}
                href={`/recipes?q=${encodeURIComponent(tag)}`}
                className="press rounded-full bg-paper-2 px-3.5 py-1.5 text-sm text-ink-2 hover:bg-paper-3 hover:text-ink"
              >
                #{tag.toLowerCase()}
              </Link>
            ))}
            {recipe.video && (
              <a
                href={recipe.video}
                target="_blank"
                rel="noreferrer"
                className="press ml-auto inline-flex items-center gap-2 rounded-full bg-tomato px-4 py-2 text-sm text-paper hover:bg-tomato-deep"
              >
                <Play className="size-3.5 fill-current" /> Watch it made
              </a>
            )}
          </div>

          <div className="mt-14 flex flex-col gap-6 rounded-[1.75rem] bg-paper-2 p-7 sm:flex-row sm:items-center">
            <Avatar seed={recipe.author.slug} size={80} className="size-20" />
            <div className="flex-1">
              <p className="eyebrow text-ink-3">Written by</p>
              <p className="font-display mt-2 text-3xl leading-none">{recipe.author.name}</p>
              <p className="mt-3 text-ink-2">{recipe.author.bio}</p>
            </div>
            <Link
              href={`/cooks/${recipe.author.slug}`}
              className="press inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-ink/20 px-4 py-2 text-sm hover:border-ink/50 sm:self-center"
            >
              {recipe.author._count.recipes} recipes <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <div className="mt-20">
            <Comments recipeId={recipe.id} authorName={recipe.author.name} initialComments={comments} />
          </div>
        </div>
      </Container>
      </ServingsProvider>

      {related.length > 0 && (
        <section className="no-print mt-28">
          <Container>
            <SectionHeading
              eyebrow="Keep cooking"
              title="You might also like"
              href={`/recipes?category=${recipe.category.slug}`}
              linkLabel={`More ${recipe.category.name.toLowerCase()}`}
            />
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {related.map((item) => (
                <RecipeCard key={item.id} recipe={item} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <a
        href="#comments"
        className="no-print press fixed right-5 bottom-5 z-30 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-paper shadow-float lg:hidden"
      >
        <MessageCircle className="size-4" /> {recipe._count.comments}
      </a>
    </article>
  );
}

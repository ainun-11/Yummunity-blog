import { ArrowRight, ArrowUpRight, Eye, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AuthorCard } from '@/components/author/author-card';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { HeroBasket } from '@/components/shop/hero-basket';
import { IngredientImage } from '@/components/shop/ingredient-image';
import { Container } from '@/components/ui/container';
import { Rail } from '@/components/ui/rail';
import { Reveal } from '@/components/ui/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { api } from '@/lib/api';
import { formatCompact, formatNumber, formatPrice } from '@/lib/format';

const QUICK_LINKS = [
  { label: 'Under £2 a head', href: '/recipes?maxCost=2&sort=cheapest' },
  { label: 'Under 30 minutes', href: '/recipes?maxMinutes=30' },
  { label: 'Pasta', href: '/recipes?category=pasta' },
  { label: 'Vegetarian', href: '/recipes?category=vegetarian' },
  { label: 'Seafood', href: '/recipes?category=seafood' },
];

const STEPS = [
  {
    title: 'Choose a recipe',
    text: 'Every ingredient is already matched to real packs, scaled to however many you are feeding.',
  },
  {
    title: 'Pick your brands',
    text: 'Value, everyday, premium or a small producer, line by line. Or flip the whole basket in one tap.',
  },
  {
    title: 'Skip what you have',
    text: 'Tell us once that you keep olive oil in. We remember it for every recipe after.',
  },
  {
    title: 'Cook more, waste less',
    text: 'Add a second recipe and packs are shared. We suggest dinners that use up what is left over.',
  },
];

export default async function HomePage() {
  const [featured, trending, categories, cuisines, stats, quick, thrifty, authors, shelf] = await Promise.all([
    api.featured(),
    api.trending(),
    api.categories(),
    api.cuisines(),
    api.stats(),
    api.recipes({ maxMinutes: 30, sort: 'top', limit: 10 }),
    api.recipes({ maxCost: 2, sort: 'top', limit: 10 }),
    api.authors({ limit: 4 }),
    api.ingredients({ limit: 16 }),
  ]);

  const [hero, lead, ...picks] = featured;
  const heroDetail = await api.recipe(hero.slug);
  const pantryPicks = shelf.items.filter((i) => !i.staple).slice(0, 4);

  return (
    <>
      {/* Hero */}
      <Container className="grid grid-cols-1 items-center gap-14 pt-8 pb-20 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-28">
        <div className="min-w-0 lg:col-span-7">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-ink-3">
              <span className="size-1.5 rounded-full bg-herb" />
              {formatNumber(stats.recipes)} recipes · {formatNumber(stats.products)} products · one basket
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <h1 className="font-display mt-6 text-[clamp(3.1rem,7.4vw,7rem)] leading-[0.9] tracking-[-0.02em]">
              Pick a recipe. <em className="text-tomato">We’ll pack</em> the shopping.
            </h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-7 max-w-xl text-lg text-ink-2">
              Every ingredient matched to real packs in up to four brands. Go thrifty or treat yourself, skip what is already in
              your cupboard, and see what it costs a head before you buy a thing.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <form action="/recipes" className="mt-9 flex max-w-xl items-center gap-2 rounded-full border border-line bg-card p-2 shadow-lift focus-within:border-ink/40">
              <Search className="ml-3 size-5 shrink-0 text-ink-3" strokeWidth={1.75} />
              <label htmlFor="hero-search" className="sr-only">
                Search recipes
              </label>
              <input
                id="hero-search"
                name="q"
                placeholder="What are you cooking? Try “lamb” or “Thai”"
                className="h-11 min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3"
              />
              <button type="submit" className="press h-11 rounded-full bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-ink-2">
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-ink-3">Popular:</span>
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="press rounded-full bg-paper-2 px-3.5 py-1.5 text-sm text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={0.1} className="relative mx-auto max-w-[460px]">
            {heroDetail ? (
              <HeroBasket
                recipe={{ slug: heroDetail.slug, title: heroDetail.title, image: heroDetail.image, servings: heroDetail.servings }}
                lines={heroDetail.ingredients}
              />
            ) : (
              <RecipeCard recipe={hero} variant="feature" priority />
            )}
            <p className="mt-4 text-center text-xs text-ink-3">Try it. Flip between thrifty and treat.</p>
          </Reveal>
        </div>
      </Container>

      {/* Numbers */}
      <Container>
        <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
          {[
            { label: 'Recipes', value: stats.recipes },
            { label: 'Ingredients', value: stats.ingredients },
            { label: 'Products', value: stats.products },
            { label: 'Brands', value: stats.brands },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`flex items-baseline justify-between gap-4 px-1 py-6 sm:px-6 ${index % 2 ? 'border-l border-line pl-5' : ''} ${index > 1 ? 'border-t border-line md:border-t-0' : ''} ${index === 2 ? 'md:border-l' : ''}`}
            >
              <dt className="eyebrow text-ink-3">{item.label}</dt>
              <dd className="font-display text-5xl tabular-nums">{formatNumber(item.value)}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* How it works */}
      <section className="pt-24">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title={
              <>
                From recipe to basket in <em>one tap</em>
              </>
            }
          />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.05} className="bg-card p-7">
                <span className="font-display text-5xl leading-none text-tomato tabular-nums">{index + 1}</span>
                <p className="font-display mt-6 text-[1.7rem] leading-none">{step.title}</p>
                <p className="mt-3 text-[0.95rem] text-ink-2">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* Thrifty */}
      <section className="pt-24">
        <Container>
          <SectionHeading
            eyebrow="Thrifty"
            title={
              <>
                Good food under <em>£2 a head</em>
              </>
            }
            description="Costed from the actual packs, at what you will use. Staples from your cupboard not included."
            href="/recipes?maxCost=2&sort=cheapest"
            linkLabel="All budget recipes"
          />
          <Rail label="Budget recipes" className="mt-2">
            {thrifty.items.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} className="w-[72vw] shrink-0 snap-start sm:w-[300px]" />
            ))}
          </Rail>
        </Container>
      </section>

      {/* Categories */}
      <section className="pt-24">
        <Container>
          <SectionHeading eyebrow="Browse" title="What are you craving?" href="/recipes" linkLabel="All recipes" />
          <ul className="no-scrollbar -mx-5 mt-10 flex gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 md:grid-cols-5 lg:grid-cols-7">
            {categories.map((category) => (
              <li key={category.slug} className="shrink-0">
                <Link
                  href={`/recipes?category=${category.slug}`}
                  className="group press flex w-32 flex-col items-center rounded-[1.5rem] px-2 pt-4 pb-5 text-center transition-colors duration-300 hover:bg-paper-2 sm:w-auto"
                >
                  <span className="relative grid size-24 place-items-center rounded-full bg-paper-2 transition-colors duration-300 group-hover:bg-card">
                    <Image
                      src={category.image}
                      alt=""
                      width={120}
                      height={75}
                      className="w-20 object-contain transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-1 group-hover:scale-105"
                    />
                  </span>
                  <span className="mt-3 font-medium">{category.name}</span>
                  <span className="font-mono text-xs text-ink-3">{category.recipeCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Editor's picks */}
      <section className="pt-24">
        <Container>
          <SectionHeading
            eyebrow="Editor’s picks"
            title={
              <>
                Worth clearing <em>the evening</em> for
              </>
            }
            href="/recipes?sort=top"
            linkLabel="Top rated"
          />
          <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-7">
              <RecipeCard recipe={lead} variant="feature" />
            </Reveal>
            <div className="flex flex-col divide-y divide-line lg:col-span-5">
              {picks.map((recipe, index) => (
                <Reveal key={recipe.id} delay={index * 0.05} className="py-5 first:pt-0 last:pb-0">
                  <RecipeCard recipe={recipe} variant="row" />
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Quick dinners */}
      <section className="pt-24">
        <Container>
          <SectionHeading
            eyebrow="Weeknights"
            title="Dinner in thirty minutes"
            description="Short on time, not on flavour. Every one of these is on the table in half an hour or less."
            href="/recipes?maxMinutes=30"
          />
          <Rail label="Quick dinners" className="mt-2">
            {quick.items.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} className="w-[72vw] shrink-0 snap-start sm:w-[300px]" />
            ))}
          </Rail>
        </Container>
      </section>

      {/* Trending */}
      <section className="pt-28">
        <div className="grain mx-3 overflow-hidden rounded-[2.5rem] bg-ink py-20 text-paper sm:mx-5">
          <Container>
            <SectionHeading
              tone="dark"
              eyebrow="Trending this week"
              title="What everyone is cooking"
              href="/recipes?sort=popular"
              linkLabel="Most popular"
            />
            <ol className="mt-14 grid gap-x-12 gap-y-2 md:grid-cols-2">
              {trending.map((recipe, index) => (
                <Reveal as="li" key={recipe.id} delay={index * 0.04}>
                  <Link href={`/recipes/${recipe.slug}`} className="group flex items-center gap-5 border-t border-paper/15 py-5">
                    <span className="font-display w-8 shrink-0 text-5xl leading-none text-tomato tabular-nums sm:w-12 sm:text-6xl">{index + 1}</span>
                    <div className="img-zoom relative size-16 shrink-0 overflow-hidden rounded-2xl sm:size-20">
                      <Image src={recipe.image} alt="" fill sizes="80px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[1.4rem] leading-[1.05] sm:text-[1.7rem]">
                        <span className="link-underline">{recipe.title}</span>
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-paper/60">
                        <span>{recipe.cuisine}</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="size-3.5" /> {formatCompact(recipe.views)} views
                        </span>
                      </p>
                    </div>
                    <ArrowUpRight className="hidden size-5 shrink-0 text-paper/40 sm:block transition-[color,transform] duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper" />
                  </Link>
                </Reveal>
              ))}
            </ol>
          </Container>
        </div>
      </section>

      {/* Cuisine index */}
      <section className="pt-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="The index"
              title={
                <>
                  A world of <em>kitchens</em>
                </>
              }
              description={`From Jamaican jerk to Polish pierogi. Pick a cuisine and start cooking. ${stats.cuisines} and growing.`}
            />
            <Link href="/cuisines" className="group mt-8 inline-flex items-center gap-2 font-medium text-tomato">
              <span className="link-underline">See every cuisine</span>
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {cuisines.slice(0, 24).map((cuisine, index) => (
              <li key={cuisine.name} className={index >= 12 ? 'hidden sm:block' : undefined}>
                <Link
                  href={`/recipes?cuisine=${encodeURIComponent(cuisine.name)}`}
                  className="group flex items-baseline gap-3 border-b border-line py-3 transition-colors hover:text-tomato"
                >
                  <span className="font-display text-2xl">{cuisine.name}</span>
                  <span className="leader" />
                  <span className="font-mono text-xs text-ink-3 tabular-nums group-hover:text-tomato">{cuisine.recipeCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Cooks */}
      <section className="pt-28">
        <Container>
          <SectionHeading
            eyebrow="The cooks"
            title="The people behind the recipes"
            description="Pastry cooks, supper club hosts and home cooks. Each one tells you exactly what they buy, so you can too."
            href="/cooks"
            linkLabel="Meet everyone"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {authors.items.map((author, index) => (
              <Reveal key={author.id} delay={index * 0.05}>
                <AuthorCard author={author} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Pantry */}
      <section className="pt-28">
        <Container>
          <div className="grid overflow-hidden rounded-[2.5rem] bg-herb text-paper lg:grid-cols-2">
            <div className="flex flex-col justify-between gap-10 p-10 sm:p-14">
              <div>
                <p className="eyebrow text-paper/70">The pantry</p>
                <h2 className="font-display mt-4 text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.95]">
                  Just topping up? <em>Browse the shelves.</em>
                </h2>
                <p className="mt-5 max-w-md text-paper/75">
                  {formatNumber(stats.ingredients)} ingredients in {stats.brands} brands, from value lines to small producers. Everything
                  lands in the same basket as your recipes.
                </p>
              </div>
              <Link
                href="/pantry"
                className="press inline-flex w-fit items-center gap-2 rounded-full bg-paper px-6 py-3 font-medium text-ink transition-colors hover:bg-card"
              >
                Browse the pantry <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-4">
              {pantryPicks.map((item) => (
                <Link
                  key={item.slug}
                  href={`/pantry?q=${encodeURIComponent(item.name)}`}
                  className="group flex flex-col justify-between rounded-[1.75rem] bg-paper p-5 text-ink"
                >
                  <IngredientImage
                    src={item.image}
                    name={item.name}
                    size={160}
                    className="mx-auto aspect-square w-3/4 bg-transparent"
                    imageClassName="w-full transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-105 group-hover:-rotate-2"
                  />
                  <div className="mt-3">
                    <p className="text-sm leading-tight font-medium">{item.name}</p>
                    <p className="mt-1 text-xs text-ink-3">
                      {item.productCount} options{item.fromPrice !== null && <> · from {formatPrice(item.fromPrice)}</>}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

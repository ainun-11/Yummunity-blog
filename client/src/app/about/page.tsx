import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/ui/reveal';
import { api } from '@/lib/api';
import { formatNumber } from '@/lib/format';

export const metadata: Metadata = { title: 'About' };

const PRINCIPLES = [
  {
    title: 'Tested at home',
    text: 'Every recipe is cooked in a normal kitchen, with normal pans, before it goes anywhere near the site.',
  },
  {
    title: 'Written to be followed',
    text: 'Clear quantities, honest timings and steps you can tick off as you go. No life story before the ingredients.',
  },
  {
    title: 'Made by a community',
    text: 'Cooks reply to the notes you leave. Tips from readers make every recipe a little better over time.',
  },
];

export default async function AboutPage() {
  const [stats, trending] = await Promise.all([api.stats(), api.trending()]);
  const mosaic = trending.slice(0, 4);

  return (
    <>
      <Container className="pt-10 lg:pt-16">
        <p className="eyebrow text-tomato">About Yummunity</p>
        <h1 className="font-display mt-5 max-w-5xl text-[clamp(3rem,7.5vw,7rem)] leading-[0.9] tracking-[-0.015em]">
          A cookbook that is <em>written by everyone</em> who cooks from it.
        </h1>
      </Container>

      <Container className="mt-16 grid gap-4 sm:grid-cols-4 sm:grid-rows-2">
        {mosaic.map((recipe, index) => (
          <Reveal
            key={recipe.id}
            delay={index * 0.06}
            className={index === 0 ? 'sm:col-span-2 sm:row-span-2' : index === 3 ? 'sm:col-span-2' : ''}
          >
            <Link href={`/recipes/${recipe.slug}`} className="group relative block h-full overflow-hidden rounded-[1.75rem]">
              <div className={`img-zoom relative h-full ${index === 0 ? 'aspect-square' : index === 3 ? 'aspect-[2/1]' : 'aspect-square'}`}>
                <Image src={recipe.image} alt={recipe.title} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
            </Link>
          </Reveal>
        ))}
      </Container>

      <Container className="mt-24 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-5xl leading-[0.98]">Why we started</h2>
        </div>
        <div className="space-y-6 text-lg leading-relaxed text-ink-2 lg:col-span-7">
          <p>
            Yummunity began as a shared document between a handful of friends who were tired of recipes that did not work. Timings
            that were wildly optimistic, ingredients nobody could find, methods that skipped the one step that mattered.
          </p>
          <p>
            So we kept our own. Every dish was cooked, corrected and annotated by whoever made it next. The document got long, then
            it got shared, and eventually it needed a proper home.
          </p>
          <p className="text-ink">
            Today it holds {formatNumber(stats.recipes)} recipes from {stats.authors} cooks, spanning {stats.cuisines} cuisines,
            with {formatNumber(stats.comments)} notes from people who made them.
          </p>
        </div>
      </Container>

      <Container className="mt-24">
        <ol className="grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line md:grid-cols-3">
          {PRINCIPLES.map((principle, index) => (
            <li key={principle.title} className="bg-card p-8 sm:p-10">
              <span className="font-display text-6xl text-tomato">0{index + 1}</span>
              <h3 className="font-display mt-6 text-3xl">{principle.title}</h3>
              <p className="mt-3 text-ink-2">{principle.text}</p>
            </li>
          ))}
        </ol>
      </Container>

      <Container className="mt-24">
        <div className="grain flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[2.5rem] bg-ink p-10 text-paper sm:p-14 md:flex-row md:items-end">
          <h2 className="font-display max-w-2xl text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95]">
            Got a recipe your family fights over? <em className="text-tomato">We want it.</em>
          </h2>
          <Link
            href="/cooks"
            className="press inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-6 py-3 font-medium text-ink hover:bg-card"
          >
            Meet the cooks <ArrowRight className="size-4" />
          </Link>
        </div>
      </Container>
    </>
  );
}

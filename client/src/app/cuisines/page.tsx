import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/components/ui/reveal';
import { api } from '@/lib/api';

export const metadata: Metadata = { title: 'Cuisines' };

export default async function CuisinesPage() {
  const cuisines = await api.cuisines();
  const [spotlight, ...rest] = cuisines;
  const alphabetical = [...cuisines].sort((a, b) => a.name.localeCompare(b.name));
  const letters = [...new Set(alphabetical.map((c) => c.name[0]))];

  return (
    <Container className="pt-10 lg:pt-16">
      <header className="grid gap-8 border-b border-line pb-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="eyebrow text-tomato">The index</p>
          <h1 className="font-display mt-5 text-[clamp(3rem,7vw,6rem)] leading-[0.92]">
            {cuisines.length} cuisines, <em>one table</em>
          </h1>
        </div>
        <p className="self-end text-lg text-ink-2 lg:col-span-4">
          Every recipe on Yummunity is filed by where it comes from. Start with the biggest kitchens or jump straight to a letter.
        </p>
      </header>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href={`/recipes?cuisine=${encodeURIComponent(spotlight.name)}`} className="group relative block overflow-hidden rounded-[1.75rem] sm:col-span-2 sm:row-span-2">
          <div className="img-zoom relative aspect-square h-full w-full sm:aspect-auto">
            {spotlight.image && <Image src={spotlight.image} alt="" fill priority sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 text-paper">
            <p className="eyebrow text-paper/70">Most recipes</p>
            <p className="font-display mt-2 text-6xl leading-none">{spotlight.name}</p>
            <p className="mt-2 font-mono text-sm text-paper/80">{spotlight.recipeCount} recipes</p>
          </div>
        </Link>
        {rest.slice(0, 8).map((cuisine, index) => (
          <Reveal key={cuisine.name} delay={index * 0.03}>
            <CuisineTile name={cuisine.name} count={cuisine.recipeCount} image={cuisine.image} />
          </Reveal>
        ))}
      </div>

      <section className="mt-24" aria-labelledby="az-heading">
        <div className="flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
          <h2 id="az-heading" className="font-display text-5xl">
            A to Z
          </h2>
          <nav aria-label="Jump to letter" className="flex flex-wrap gap-1">
            {letters.map((letter) => (
              <a
                key={letter}
                href={`#letter-${letter}`}
                className="press grid size-9 place-items-center rounded-full font-mono text-sm text-ink-2 hover:bg-paper-2 hover:text-ink"
              >
                {letter}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-6 columns-1 gap-12 sm:columns-2 lg:columns-3">
          {letters.map((letter) => (
            <div key={letter} id={`letter-${letter}`} className="mb-8 break-inside-avoid">
              <p className="font-display text-4xl text-tomato">{letter}</p>
              <ul className="mt-2">
                {alphabetical
                  .filter((c) => c.name[0] === letter)
                  .map((cuisine) => (
                    <li key={cuisine.name}>
                      <Link
                        href={`/recipes?cuisine=${encodeURIComponent(cuisine.name)}`}
                        className="group flex items-center gap-3 border-b border-line py-2.5 transition-colors hover:text-tomato"
                      >
                        {cuisine.image && (
                          <Image src={cuisine.image} alt="" width={32} height={32} className="size-8 rounded-full object-cover" />
                        )}
                        <span className="text-lg">{cuisine.name}</span>
                        <span className="leader" />
                        <span className="font-mono text-xs text-ink-3 tabular-nums">{cuisine.recipeCount}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </Container>
  );
}

function CuisineTile({ name, count, image }: { name: string; count: number; image: string | null }) {
  return (
    <Link href={`/recipes?cuisine=${encodeURIComponent(name)}`} className="group relative block overflow-hidden rounded-[1.5rem]">
      <div className="img-zoom relative aspect-[4/3]">
        {image && <Image src={image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-paper">
        <p className="font-display text-3xl leading-none">{name}</p>
        <p className="font-mono text-xs text-paper/80">{count}</p>
      </div>
    </Link>
  );
}

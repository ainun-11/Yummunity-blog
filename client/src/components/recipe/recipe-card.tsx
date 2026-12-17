import { Clock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { difficultyLabel, formatMinutes, formatPrice } from '@/lib/format';
import type { RecipeCard as Recipe } from '@/lib/types';
import { Rating } from './rating';
import { SaveButton } from './save-button';

interface RecipeCardProps {
  recipe: Recipe;
  variant?: 'default' | 'feature' | 'row';
  priority?: boolean;
  className?: string;
}

export function RecipeCard({ recipe, variant = 'default', priority, className }: RecipeCardProps) {
  const href = `/recipes/${recipe.slug}`;

  if (variant === 'row') {
    return (
      <article className={cn('group relative', className)}>
        <Link href={href} className="flex items-center gap-4">
          <div className="img-zoom relative size-24 shrink-0 overflow-hidden rounded-2xl bg-paper-2 sm:size-28">
            <Image src={recipe.image} alt="" fill sizes="112px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow text-ink-3">
              {recipe.cuisine} · {recipe.category.name}
            </p>
            <h3 className="font-display mt-2 text-[1.45rem] leading-[1.08]">
              <span className="link-underline">{recipe.title}</span>
            </h3>
            <p className="mt-2 flex items-center gap-3 text-[0.8rem] text-ink-2">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 text-ink-3" />
                {formatMinutes(recipe.totalMinutes)}
              </span>
              <Rating value={recipe.rating} />
              <span className="font-mono text-ink-3">{formatPrice(recipe.costPerServing)}/head</span>
            </p>
          </div>
        </Link>
      </article>
    );
  }

  const feature = variant === 'feature';

  return (
    <article className={cn('group relative', className)}>
      <Link href={href} className="block">
        <div
          className={cn(
            'img-zoom relative overflow-hidden rounded-[1.25rem] bg-paper-2',
            feature ? 'aspect-[5/4]' : 'aspect-[4/5]',
          )}
        >
          <Image
            src={recipe.image}
            alt={recipe.title}
            fill
            priority={priority}
            sizes={feature ? '(min-width: 1024px) 55vw, 100vw' : '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw'}
            className="object-cover"
          />
          <span className="eyebrow absolute bottom-3 left-3 rounded-full bg-paper/90 px-2.5 py-1.5 text-ink backdrop-blur-md">
            {recipe.category.name}
          </span>
        </div>
        <div className={feature ? 'mt-6' : 'mt-4'}>
          <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1.5 leading-tight text-ink-3">
            <span>{recipe.cuisine}</span>
            <span aria-hidden className="size-0.5 rounded-full bg-ink-3" />
            <span className="whitespace-nowrap">{formatMinutes(recipe.totalMinutes)}</span>
            <span aria-hidden className="hidden size-0.5 rounded-full bg-ink-3 sm:block" />
            <span className="hidden sm:inline">{difficultyLabel[recipe.difficulty]}</span>
          </p>
          <h3
            className={cn(
              'font-display mt-2.5 leading-[1.04]',
              feature ? 'text-[clamp(2rem,3.4vw,3rem)]' : 'text-[1.35rem] sm:text-[1.6rem]',
            )}
          >
            <span className="link-underline">{recipe.title}</span>
          </h3>
          {feature && <p className="mt-3 max-w-xl text-[1.05rem] text-ink-2">{recipe.excerpt}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem]">
            <Rating value={recipe.rating} count={recipe.ratingCount} />
            <span className="whitespace-nowrap text-ink-3">
              <span className="font-mono text-ink-2">{formatPrice(recipe.costPerServing)}</span> a head
            </span>
          </div>
        </div>
      </Link>
      <SaveButton slug={recipe.slug} title={recipe.title} className="absolute top-3 right-3" />
    </article>
  );
}

export function RecipeGrid({ recipes, className }: { recipes: Recipe[]; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4', className)}>
      {recipes.map((recipe, index) => (
        <RecipeCard key={recipe.id} recipe={recipe} priority={index < 4} />
      ))}
    </div>
  );
}

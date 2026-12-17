import { MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import type { AuthorSummary } from '@/lib/types';

export function AuthorCard({ author }: { author: AuthorSummary }) {
  return (
    <article className="group relative flex h-full flex-col rounded-[1.5rem] border border-line bg-card p-5 transition-[border-color,box-shadow] duration-300 hover:border-ink/20 hover:shadow-lift">
      <div className="flex items-center gap-4">
        <Avatar seed={author.slug} size={64} className="size-16 ring-4 ring-paper" />
        <div className="min-w-0">
          <h3 className="font-display text-[1.6rem] leading-none">
            <Link href={`/cooks/${author.slug}`} className="after:absolute after:inset-0">
              <span className="link-underline">{author.name}</span>
            </Link>
          </h3>
          <p className="mt-1.5 text-sm text-ink-2">{author.role}</p>
        </div>
      </div>
      <p className="mt-4 line-clamp-3 text-[0.925rem] text-ink-2">{author.bio}</p>
      <div className="mt-auto flex items-end justify-between pt-5">
        <div>
          <p className="flex items-center gap-1.5 text-[0.8rem] text-ink-3">
            <MapPin className="size-3.5" /> {author.location}
          </p>
          <p className="mt-1 font-mono text-xs text-ink-2">{author.recipeCount} recipes</p>
        </div>
        <div className="flex -space-x-3">
          {author.topRecipes.map((recipe) => (
            <Image
              key={recipe.slug}
              src={recipe.image}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full object-cover ring-[3px] ring-card transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5"
            />
          ))}
        </div>
      </div>
    </article>
  );
}

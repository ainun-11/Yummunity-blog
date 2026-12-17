'use client';

import { Link2, Printer } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { clientApi } from '@/lib/api';
import { SaveButton } from './save-button';

export function RecipeActions({ slug, title }: { slug: string; title: string }) {
  useEffect(() => {
    const key = `yummunity.viewed.${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    clientApi.recordView(slug).catch(() => undefined);
  }, [slug]);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied', { description: 'Send it to whoever is cooking tonight.' });
    } catch {
      toast('Could not copy the link');
    }
  };

  const secondary =
    'press inline-flex h-11 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm text-ink-2 transition-colors hover:border-ink/40 hover:text-ink';

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <SaveButton slug={slug} title={title} variant="inline" />
      <button type="button" onClick={share} className={secondary}>
        <Link2 className="size-4" /> Share
      </button>
      <button type="button" onClick={() => window.print()} className={secondary}>
        <Printer className="size-4" /> Print
      </button>
    </div>
  );
}

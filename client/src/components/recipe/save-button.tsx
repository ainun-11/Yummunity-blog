'use client';

import { Bookmark } from 'lucide-react';
import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/cn';
import { toggleSaved, useSaved } from '@/lib/saved';

interface SaveButtonProps {
  slug: string;
  title: string;
  variant?: 'floating' | 'inline';
  className?: string;
}

export function SaveButton({ slug, title, variant = 'floating', className }: SaveButtonProps) {
  const router = useRouter();
  const saved = useSaved().includes(slug);

  const onClick = () => {
    const nowSaved = toggleSaved(slug);
    toast(nowSaved ? 'Saved to your recipes' : 'Removed from saved', {
      description: title,
      action: nowSaved ? { label: 'View', onClick: () => router.push('/saved') } : undefined,
    });
  };

  const icon = (
    <motion.span
      key={saved ? 'on' : 'off'}
      initial={{ scale: 0.7 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', duration: 0.35, bounce: 0.45 }}
      className="grid place-items-center"
    >
      <Bookmark className={cn('size-4', saved && 'fill-current')} strokeWidth={1.75} />
    </motion.span>
  );

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          'press inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors duration-200',
          saved ? 'border-ink bg-ink text-paper' : 'border-line bg-card text-ink hover:border-ink/40',
          className,
        )}
      >
        {icon}
        {saved ? 'Saved' : 'Save recipe'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      className={cn(
        'press grid size-9 place-items-center rounded-full backdrop-blur-md transition-colors duration-200',
        saved ? 'bg-tomato text-paper' : 'bg-paper/85 text-ink hover:bg-paper',
        className,
      )}
    >
      {icon}
    </button>
  );
}

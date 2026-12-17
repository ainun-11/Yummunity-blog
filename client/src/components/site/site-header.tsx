'use client';

import { Bookmark, Menu, Search, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBasket } from '@/lib/basket';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import { useSaved } from '@/lib/saved';
import { setPanel } from '@/lib/ui-store';
import { Logo } from './logo';

export const NAV = [
  { href: '/recipes', label: 'Recipes' },
  { href: '/cuisines', label: 'Cuisines' },
  { href: '/cooks', label: 'Cooks' },
  { href: '/pantry', label: 'Pantry' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { count, total } = useBasket();
  const saved = useSaved().length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
        event.preventDefault();
        setPanel('search');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300',
        scrolled ? 'border-b border-line/80 bg-paper/85 backdrop-blur-md' : 'border-b border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="ml-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative block rounded-full px-3.5 py-2 text-[0.9rem] transition-colors duration-200',
                      active ? 'text-ink' : 'text-ink-2 hover:text-ink',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-paper-2"
                        transition={{ type: 'spring', duration: 0.4, bounce: 0.1 }}
                      />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPanel('search')}
            className="press group hidden h-10 items-center gap-2.5 rounded-full border border-line bg-card/70 pr-2 pl-3.5 text-sm text-ink-3 transition-colors hover:border-ink-3/40 hover:text-ink-2 sm:flex"
          >
            <Search className="size-4" strokeWidth={1.75} />
            <span className="pr-6">Search recipes</span>
            <kbd className="rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[0.65rem] text-ink-3">
              Ctrl K
            </kbd>
          </button>
          <IconButton label="Search" onClick={() => setPanel('search')} className="sm:hidden">
            <Search className="size-[1.15rem]" strokeWidth={1.75} />
          </IconButton>
          <IconLink href="/saved" label={`Saved recipes${saved ? ` (${saved})` : ''}`} count={saved}>
            <Bookmark className="size-[1.15rem]" strokeWidth={1.75} />
          </IconLink>
          <IconButton label={`Open basket${count ? `, ${count} items` : ''}`} onClick={() => setPanel('bag')} count={count}>
            <ShoppingBag className="size-[1.15rem]" strokeWidth={1.75} />
          </IconButton>
          <AnimatePresence initial={false}>
            {count > 0 && (
              <motion.button
                type="button"
                onClick={() => setPanel('bag')}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="-ml-1 hidden overflow-hidden whitespace-nowrap font-mono text-sm tabular-nums text-ink-2 hover:text-ink lg:block"
                aria-hidden
                tabIndex={-1}
              >
                {formatPrice(total)}
              </motion.button>
            )}
          </AnimatePresence>
          <IconButton label="Open menu" onClick={() => setPanel('menu')} className="md:hidden">
            <Menu className="size-[1.15rem]" strokeWidth={1.75} />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

function CountBadge({ count }: { count: number }) {
  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ type: 'spring', duration: 0.35, bounce: 0.35 }}
          className="absolute -top-0.5 -right-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-tomato px-1 font-mono text-[0.6rem] font-medium text-paper"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

const iconClass =
  'press relative grid size-10 place-items-center rounded-full text-ink-2 transition-colors duration-200 hover:bg-paper-2 hover:text-ink';

function IconButton({
  label,
  onClick,
  count = 0,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  count?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn(iconClass, className)}>
      {children}
      <CountBadge count={count} />
    </button>
  );
}

function IconLink({ href, label, count = 0, children }: { href: string; label: string; count?: number; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} className={iconClass}>
      {children}
      <CountBadge count={count} />
    </Link>
  );
}

'use client';

import { ArrowUpRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { Overlay } from '@/components/ui/overlay';
import { setPanel, usePanel } from '@/lib/ui-store';
import { Logo } from './logo';
import { NAV } from './site-header';

export function MobileMenu() {
  const open = usePanel() === 'menu';
  const close = () => setPanel(null);

  return (
    <Overlay open={open} onClose={close} variant="sheet" label="Menu" className="inset-x-0 top-0 rounded-b-[2rem] bg-paper px-5 pt-3 pb-8 shadow-float">
      <div className="flex h-12 items-center justify-between">
        <Logo />
        <button type="button" onClick={close} aria-label="Close menu" className="press grid size-10 place-items-center rounded-full hover:bg-paper-2">
          <X className="size-5" />
        </button>
      </div>
      <nav aria-label="Mobile" className="mt-6">
        <ul>
          {[{ href: '/', label: 'Home' }, ...NAV, { href: '/saved', label: 'Saved' }].map((item, index) => (
            <motion.li
              key={item.href}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.08 + index * 0.035, duration: 0.3, ease: [0.23, 1, 0.32, 1] } }}
              className="border-b border-line"
            >
              <Link href={item.href} onClick={close} className="flex items-center justify-between py-3.5">
                <span className="font-display text-4xl">{item.label}</span>
                <ArrowUpRight className="size-5 text-ink-3" />
              </Link>
            </motion.li>
          ))}
        </ul>
      </nav>
    </Overlay>
  );
}

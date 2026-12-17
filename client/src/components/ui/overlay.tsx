'use client';

import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'dialog' | 'drawer' | 'sheet';

const panelMotion: Record<Variant, HTMLMotionProps<'div'>> = {
  dialog: {
    initial: { opacity: 0, scale: 0.97, y: -8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] } },
    exit: { opacity: 0, scale: 0.98, transition: { duration: 0.14, ease: [0.23, 1, 0.32, 1] } },
  },
  drawer: {
    initial: { x: '100%' },
    animate: { x: 0, transition: { duration: 0.45, ease: [0.32, 0.72, 0, 1] } },
    exit: { x: '100%', transition: { duration: 0.3, ease: [0.32, 0.72, 0, 1] } },
  },
  sheet: {
    initial: { y: '-100%' },
    animate: { y: 0, transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] } },
    exit: { y: '-100%', transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } },
  },
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  variant: Variant;
  label: string;
  className?: string;
  children: ReactNode;
}

export function Overlay({ open, onClose, variant, label, className, children }: OverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    root.style.paddingRight = `${scrollbar}px`;

    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current;
      const target = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
      target?.focus();
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      root.style.overflow = '';
      root.style.paddingRight = '';
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="presentation">
          <motion.div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={cn('absolute', className)}
            {...panelMotion[variant]}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

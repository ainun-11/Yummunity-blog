'use client';

import { MotionConfig } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { setPanel } from '@/lib/ui-store';
import { BagDrawer } from './bag-drawer';
import { MobileMenu } from './mobile-menu';
import { SearchDialog } from './search-dialog';

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    setPanel(null);
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      {children}
      <SearchDialog />
      <BagDrawer />
      <MobileMenu />
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: '!rounded-2xl !border-line !bg-ink !text-paper !font-sans',
          descriptionClassName: '!text-paper/70',
        }}
      />
    </MotionConfig>
  );
}

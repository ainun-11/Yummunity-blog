import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { BasketView } from './basket-view';

export const metadata: Metadata = { title: 'Your basket' };

export default function BasketPage() {
  return (
    <Container className="pt-10 lg:pt-16">
      <BasketView />
    </Container>
  );
}

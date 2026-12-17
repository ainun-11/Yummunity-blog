import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { SavedRecipes } from './saved-recipes';

export const metadata: Metadata = { title: 'Saved recipes' };

export default function SavedPage() {
  return (
    <Container className="pt-10 lg:pt-16">
      <header className="border-b border-line pb-12">
        <p className="eyebrow text-tomato">Your cookbook</p>
        <h1 className="font-display mt-5 text-[clamp(3rem,7vw,6rem)] leading-[0.92]">
          Saved for <em>later</em>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink-2">The recipes you have bookmarked, kept on this device and ready when you are.</p>
      </header>
      <SavedRecipes />
    </Container>
  );
}

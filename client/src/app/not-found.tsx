import Link from 'next/link';
import { Container } from '@/components/ui/container';

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow text-tomato">Error 404</p>
      <h1 className="font-display mt-5 text-[clamp(3rem,8vw,7rem)] leading-[0.9]">
        Off the <em>menu</em>
      </h1>
      <p className="mt-5 max-w-md text-lg text-ink-2">
        The page you are looking for has been eaten, moved, or never made it out of the kitchen.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="press rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-ink-2">
          Back to the homepage
        </Link>
        <Link href="/recipes" className="press rounded-full border border-line px-6 py-3 text-sm hover:border-ink/40">
          Browse recipes
        </Link>
      </div>
    </Container>
  );
}

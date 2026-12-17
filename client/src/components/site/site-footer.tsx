import Link from 'next/link';
import { Logo } from './logo';
import { NewsletterForm } from './newsletter-form';

const COLUMNS = [
  {
    title: 'Cook',
    links: [
      { href: '/recipes', label: 'All recipes' },
      { href: '/recipes?maxMinutes=30', label: 'Under 30 minutes' },
      { href: '/recipes?sort=top', label: 'Top rated' },
      { href: '/cuisines', label: 'Cuisines' },
    ],
  },
  {
    title: 'Community',
    links: [
      { href: '/cooks', label: 'Our cooks' },
      { href: '/saved', label: 'Saved recipes' },
      { href: '/about', label: 'About Yummunity' },
    ],
  },
  {
    title: 'Shop',
    links: [
      { href: '/basket', label: 'Your basket' },
      { href: '/recipes?maxCost=2&sort=cheapest', label: 'Dinners under £2' },
      { href: '/pantry', label: 'The pantry' },
      { href: '/pantry?aisle=Herbs+%26+Spices', label: 'Herbs and spices' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-line bg-paper-2/60">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <p className="font-display text-4xl leading-[1.05] sm:text-5xl">
              One good recipe,
              <br />
              <em className="text-tomato">every Friday.</em>
            </p>
            <p className="mt-4 max-w-sm text-ink-2">
              A short letter with what our cooks are making this week. No spam, unsubscribe whenever you like.
            </p>
            <NewsletterForm />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="eyebrow text-ink-3">{column.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="link-underline text-ink-2 transition-colors hover:text-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden border-t border-line pt-6">
          <Logo size="xl" className="-mb-[0.18em] select-none" />
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-5 py-6 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            © {new Date().getFullYear()} Yummunity. Recipe data and photos from{' '}
            <a href="https://www.themealdb.com" target="_blank" rel="noreferrer" className="link-underline text-ink-2">
              TheMealDB
            </a>
            .
          </p>
          <p>
            Made by{' '}
            <a
              href="https://glosperstudio.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-ink transition-colors hover:text-tomato"
            >
              Glosper Studio
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

import Link from 'next/link';
import { Target } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button-variants';

const LINKS = [
  { href: '/history', label: 'Historique' },
  { href: '/leaderboard', label: 'Classement' },
];

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="no-print mb-8 flex flex-wrap items-center justify-between gap-3">
      <Link href="/" className="flex h-11 items-center gap-2 text-xl font-bold">
        <Target className="h-6 w-6 text-primary" aria-hidden /> Darts OCC
      </Link>
      <nav aria-label="Principale" className="flex gap-1">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={current === l.href ? 'page' : undefined}
            className={buttonVariants({ variant: current === l.href ? 'default' : 'ghost' })}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

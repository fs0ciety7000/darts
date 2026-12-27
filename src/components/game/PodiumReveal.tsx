'use client';
import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import { Avatar } from '@/components/ui/player';
import { buttonVariants } from '@/components/ui/button-variants';
import { cn } from '@/lib/utils';
import type { RankedPlayer } from '@/lib/game';

const STEP_HEIGHTS = ['h-40', 'h-28', 'h-20'];
const STEP_ORDER = ['order-2', 'order-1', 'order-3'];

export function PodiumReveal({ ranking, mode }: { ranking: RankedPlayer[]; mode: string }) {
  const unit = mode === 'X01' ? 'restants' : 'points';
  const rest = ranking.slice(3);

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto max-w-2xl py-8 text-center">
        <h1 className="text-4xl font-bold text-balance sm:text-5xl">
          {ranking[0].name} remporte la partie
        </h1>

        <ol className="mt-12 flex items-end justify-center gap-2 sm:gap-4">
          {ranking.slice(0, 3).map((p, i) => (
            <li key={i} className={cn('flex w-28 min-w-0 flex-col items-center sm:w-40', STEP_ORDER[i])}>
              <Avatar name={p.name} color={p.color} className="h-14 w-14 text-xl" />
              <p className="mt-2 w-full truncate font-semibold">{p.name}</p>
              <p className="mb-3 text-sm text-muted tabular-nums">{p.score} {unit}</p>
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, delay: (2 - i) * 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  'flex w-full origin-bottom items-start justify-center rounded-t-xl pt-4',
                  STEP_HEIGHTS[i],
                  i === 0 ? 'bg-primary text-on-primary' : 'bg-raised'
                )}
              >
                <span className="score text-5xl">{p.position}</span>
              </motion.div>
            </li>
          ))}
        </ol>

        {rest.length > 0 && (
          <ol start={4} className="rounded-b-xl bg-surface px-5 text-left">
            {rest.map((p) => (
              <li key={p.position} className="flex gap-3 border-b border-line py-3 last:border-0">
                <span className="text-muted tabular-nums">{p.position}.</span>
                <span className="flex-1 font-semibold">{p.name}</span>
                <span className="text-muted tabular-nums">{p.score} {unit}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-10 flex flex-wrap justify-center gap-2">
          <Link href="/game/new" className={buttonVariants({ variant: 'primary', size: 'lg' })}>Nouvelle partie</Link>
          <Link href="/leaderboard" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Voir le classement</Link>
        </div>
      </section>
    </MotionConfig>
  );
}

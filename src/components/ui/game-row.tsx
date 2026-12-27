import Link from 'next/link';
import { ColorDot } from '@/components/ui/player';
import { buttonVariants } from '@/components/ui/button-variants';
import { formatDate, formatDuration, getModeLabel } from '@/lib/utils';
import type { Game, GamePlayer } from '@/lib/db/schema';

export function GameRow({ game }: { game: Game & { players: GamePlayer[] } }) {
  const { startScore } = game.config as { startScore?: number };
  const done = game.status === 'completed';
  const players = [...game.players].sort(
    (a, b) => (a.finishPosition ?? 99) - (b.finishPosition ?? 99) || a.order - b.order
  );

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
      <div className="w-28 shrink-0">
        <p className="font-semibold">
          {getModeLabel(game.mode)}
          {game.mode === 'X01' && startScore ? ` ${startScore}` : ''}
        </p>
        <p className="text-sm text-muted">{done ? formatDuration(game.startedAt, game.endedAt) : 'En cours'}</p>
      </div>
      <ol className="flex min-w-0 flex-1 basis-60 flex-wrap gap-x-5 gap-y-1">
        {players.map((p) => (
          <li key={p.id} className={`flex items-center gap-2 ${p.finishPosition === 1 ? 'font-bold' : 'text-muted'}`}>
            <ColorDot color={p.color} />
            {p.finishPosition !== null && <span>{p.finishPosition}.</span>}
            {p.playerName}
            {p.finalScore !== null && <span className="tabular-nums text-muted">({p.finalScore})</span>}
          </li>
        ))}
      </ol>
      <time className="text-sm text-muted" dateTime={new Date(game.startedAt).toISOString()}>
        {formatDate(game.startedAt)}
      </time>
      {!done && (
        <Link href={`/game/${game.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          Reprendre
        </Link>
      )}
    </li>
  );
}

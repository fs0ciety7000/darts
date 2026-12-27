'use client';
import { ColorDot } from '@/components/ui/player';
import { toRanking, type BoardProps } from '@/lib/game';
import { savedGameKey, useSavedState } from '@/lib/use-saved-state';
import { cn } from '@/lib/utils';
import { FinishBar } from './FinishBar';

const TARGETS = [20, 19, 18, 17, 16, 15, 25];

interface PlayerData {
  marks: Record<number, number>; // 0-3 per target
  score: number;
}
interface Hit {
  player: number;
  target: number;
}

/** Marks and points are replayed from the hits, which makes undo trivial. */
function replayHits(playerCount: number, hits: Hit[]): PlayerData[] {
  const data: PlayerData[] = Array.from({ length: playerCount }, () => ({
    marks: Object.fromEntries(TARGETS.map((t) => [t, 0])),
    score: 0,
  }));
  for (const { player, target } of hits) {
    if (data[player].marks[target] < 3) data[player].marks[target]++;
    else if (!closedByAll(data, target)) data[player].score += target;
  }
  return data;
}

const closedByAll = (data: PlayerData[], target: number) => data.every((p) => p.marks[target] >= 3);
const closedCount = (p: PlayerData) => TARGETS.filter((t) => p.marks[t] >= 3).length;

/** Wins by closing every target with a score at least equal to everyone else's. */
function findWinner(data: PlayerData[]) {
  const best = Math.max(...data.map((p) => p.score));
  return data.findIndex((p) => closedCount(p) === TARGETS.length && p.score === best);
}

/** Traditional chalk marks: slash, cross, circled cross. */
function Marks({ count }: { count: number }) {
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
      {count >= 1 && <path d="M9 23 23 9" />}
      {count >= 2 && <path d="M9 9l14 14" />}
      {count >= 3 && <circle cx="16" cy="16" r="14" />}
    </svg>
  );
}

export function CricketBoard({ players, gameId, onSaved }: BoardProps) {
  const [hits, setHits] = useSavedState<Hit[]>(
    savedGameKey(gameId),
    () => [],
    (v) => Array.isArray(v) && v.every((h: Hit) => players[h?.player] && TARGETS.includes(h.target))
  );

  const data = replayHits(players.length, hits);
  const scores = data.map((p) => p.score);
  const winner = findWinner(data);
  const over = winner >= 0;
  const best = Math.max(...scores);

  const order = players
    .map((_, i) => i)
    .sort((a, b) =>
      a === winner ? -1 : b === winner ? 1 : scores[b] - scores[a] || closedCount(data[b]) - closedCount(data[a])
    );

  return (
    <div className="space-y-4">
      <FinishBar
        gameId={gameId}
        ranking={toRanking(players, order, scores)}
        over={over}
        onUndo={hits.length ? () => setHits(hits.slice(0, -1)) : undefined}
        onSaved={onSaved}
      />
      <div className="overflow-x-auto rounded-xl bg-surface" tabIndex={0} role="region" aria-label="Tableau de Cricket">
        <table className="w-full text-center">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="sticky left-0 bg-surface px-4 py-4 text-left text-sm font-semibold text-muted">Cible</th>
              {players.map((p, i) => (
                <th key={i} scope="col" className="min-w-28 px-3 py-4 align-bottom">
                  <span className="flex items-center justify-center gap-2 font-semibold"><ColorDot color={p.color} />{p.name}</span>
                  <span className={cn('score mt-3 block text-6xl', best > 0 && scores[i] === best && 'text-good')}>
                    {scores[i]}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TARGETS.map((target) => {
              const closed = closedByAll(data, target);
              const label = target === 25 ? 'Bull' : String(target);
              return (
                <tr key={target} className="border-b border-line last:border-0">
                  <th scope="row" className={cn('score sticky left-0 bg-surface px-4 text-left text-4xl', closed && 'text-muted line-through')}>
                    {label}
                  </th>
                  {data.map((p, i) => (
                    <td key={i} className="p-1.5">
                      <button
                        type="button"
                        aria-label={`${players[i].name}, ${label} : ${p.marks[target]} marque${p.marks[target] > 1 ? 's' : ''} sur 3`}
                        onClick={() => setHits([...hits, { player: i, target }])}
                        disabled={over || closed}
                        className={cn(
                          'mx-auto flex h-14 w-full max-w-40 items-center justify-center rounded-lg transition-colors',
                          p.marks[target] >= 3 ? 'text-good' : 'text-ink',
                          closed ? 'opacity-60' : 'bg-raised hover:bg-line'
                        )}
                      >
                        <Marks count={p.marks[target]} />
                      </button>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">
        Une touche par marque : deux pour un double, trois pour un triple. Une cible fermée rapporte des points tant
        qu&apos;un adversaire ne l&apos;a pas fermée.
      </p>
    </div>
  );
}

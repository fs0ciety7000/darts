'use client';
import { useState } from 'react';
import { ColorDot } from '@/components/ui/player';
import { toRanking, type BoardProps } from '@/lib/game';
import { savedGameKey, useSavedState } from '@/lib/use-saved-state';
import { cn } from '@/lib/utils';
import { FinishBar } from './FinishBar';

const ROUNDS = 20;
type Cell = number | '';

export function ShanghaiBoard({ players, gameId, onSaved }: BoardProps) {
  // scores[roundIdx][playerIdx]
  const [scores, setScores] = useSavedState<Cell[][]>(
    savedGameKey(gameId),
    () => Array.from({ length: ROUNDS }, () => Array<Cell>(players.length).fill('')),
    (v) =>
      Array.isArray(v) &&
      v.length === ROUNDS &&
      v.every((row) => Array.isArray(row) && row.length === players.length && row.every((c) => c === '' || Number.isInteger(c)))
  );
  const [error, setError] = useState('');

  const totals = players.map((_, p) => scores.reduce((sum, row) => sum + Number(row[p]), 0));
  const best = Math.max(...totals);
  const over = scores.every((row) => row.every((c) => c !== ''));
  const order = players.map((_, i) => i).sort((a, b) => totals[b] - totals[a]);

  function handleInput(round: number, player: number, raw: string) {
    const max = (round + 1) * 9;
    if (!/^\d*$/.test(raw)) return;
    if (Number(raw) > max) {
      setError(`Tour ${round + 1} : le maximum est ${max} points.`);
      return;
    }
    setError('');
    setScores(scores.map((row, r) => (r === round ? row.map((c, p) => (p === player ? (raw === '' ? '' : Number(raw)) : c)) : row)));
  }

  return (
    <div className="space-y-4">
      <FinishBar gameId={gameId} ranking={toRanking(players, order, totals)} over={over} onSaved={onSaved} />
      <p role="status" className={cn('rounded-lg px-4 py-3', error ? 'bg-bad-soft font-semibold text-bad' : 'bg-surface')}>
        {error || 'À chaque tour, vise le numéro du tour et saisis les points marqués.'}
      </p>
      <div className="max-h-[85dvh] overflow-auto rounded-xl bg-surface" tabIndex={0} role="region" aria-label="Tableau de Shanghai">
        <table className="w-full text-center">
          <thead className="sticky top-0 z-20 bg-surface">
            <tr className="border-b border-line">
              <th scope="col" className="sticky left-0 bg-surface px-4 py-4 text-left text-sm font-semibold text-muted">Tour</th>
              {players.map((p, i) => (
                <th key={i} scope="col" className="min-w-28 px-3 py-4 align-bottom">
                  <span className="flex items-center justify-center gap-2 font-semibold"><ColorDot color={p.color} />{p.name}</span>
                  <span className={cn('score mt-3 block text-6xl', best > 0 && totals[i] === best && 'text-good')}>{totals[i]}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scores.map((row, r) => (
              <tr key={r} className="border-b border-line last:border-0">
                <th scope="row" className="sticky left-0 z-10 bg-surface px-4 py-2 text-left">
                  <span className="score text-3xl">{r + 1}</span>
                  <span className="block text-xs font-normal whitespace-nowrap text-muted">max {(r + 1) * 9}</span>
                </th>
                {row.map((cell, p) => (
                  <td key={p} className="p-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      aria-label={`${players[p].name}, tour ${r + 1}`}
                      value={cell}
                      onChange={(e) => handleInput(r, p, e.target.value)}
                      className="h-12 w-full max-w-32 rounded-lg border border-edge bg-bg text-center text-xl font-semibold tabular-nums"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

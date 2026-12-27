'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, ColorDot } from '@/components/ui/player';
import { toRanking, type BoardProps } from '@/lib/game';
import { savedGameKey, useSavedState } from '@/lib/use-saved-state';
import { cn } from '@/lib/utils';
import {
  addDart, dartLabel, dartValue, rankPlayers, replaceDart, replay, undoDart,
  type Dart, type OutRule, type Turn, type TurnResult,
} from '@/lib/x01';
import { DartPad } from './DartPad';
import { FinishBar } from './FinishBar';

interface X01BoardProps extends BoardProps {
  startScore: number;
  outRule: OutRule;
}

const isDart = (d: Dart) => d && Number.isInteger(d.n) && Number.isInteger(d.m);
const ordinal = (n: number) => (n === 1 ? '1er' : `${n}e`);
const oneDecimal = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function X01Board({ players, startScore, outRule, gameId, onSaved }: X01BoardProps) {
  const [turns, setTurns] = useSavedState<Turn[]>(
    savedGameKey(gameId),
    () => [],
    (v) => Array.isArray(v) && v.every((t: Turn) => players[t?.player] && Array.isArray(t.darts) && t.darts.every(isDart))
  );
  const [editing, setEditing] = useState<{ turn: number; dart: number } | null>(null);

  const state = replay(startScore, players.length, turns, outRule);
  const { scores, finishers, averages, current, openDarts } = state;
  const over = current === null;

  function handleDart(dart: Dart) {
    if (editing) {
      setTurns(replaceDart(turns, editing.turn, editing.dart, dart));
      setEditing(null);
    } else {
      setTurns(addDart(turns, state, dart));
    }
  }

  // Group turns by player for the history table; idx points back into `turns`.
  const byPlayer = players.map((_, p) =>
    state.turns.map((t, idx) => ({ ...t, idx })).filter((t) => t.player === p && t.darts.length > 0)
  );
  const roundCount = Math.max(0, ...byPlayer.map((t) => t.length));

  const lastClosed = openDarts.length === 0 ? state.turns.findLast((t) => t.darts.length > 0) : undefined;
  const edited = editing && state.turns[editing.turn];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr] lg:items-start">
      <ol aria-label="Scores" className="overflow-hidden rounded-xl bg-surface">
        {players.map((p, i) => {
          const active = current === i;
          const place = finishers.indexOf(i);
          return (
            <li
              key={i}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'flex items-center gap-3 border-b border-line px-4 last:border-0 sm:px-6',
                active ? 'bg-raised py-5' : 'py-3'
              )}
            >
              <Avatar name={p.name} color={p.color} />
              <div className="min-w-0 flex-1">
                <p className={cn('truncate font-semibold', active ? 'text-2xl' : 'text-lg')}>{p.name}</p>
                <p className="text-sm text-muted">
                  {place >= 0 ? `${ordinal(place + 1)}, terminé` : `Moyenne ${oneDecimal.format(averages[i])}`}
                </p>
                {active && <DartSlots darts={openDarts} />}
              </div>
              <span
                className={cn('score', active ? 'text-8xl sm:text-9xl' : 'text-5xl', place >= 0 && 'text-good')}
              >
                {scores[i]}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="space-y-4 lg:sticky lg:top-4 lg:row-span-2">
        {editing && edited ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border-2 border-primary px-4 py-2">
            <p role="status">
              Correction : {players[edited.player].name}, fléchette {editing.dart + 1} (
              {dartLabel(edited.darts[editing.dart])})
            </p>
            <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Fermer</Button>
          </div>
        ) : (
          <TurnNotice turn={lastClosed} name={lastClosed ? players[lastClosed.player].name : ''} next={over ? null : players[current].name} />
        )}
        {(!over || editing) && <DartPad onDart={handleDart} />}
        <FinishBar
          gameId={gameId}
          ranking={toRanking(players, rankPlayers(state), scores)}
          over={over}
          onUndo={turns.length ? () => { setEditing(null); setTurns(undoDart(turns, state)); } : undefined}
          onSaved={onSaved}
        />
      </div>

      {roundCount > 0 && (
        <section aria-labelledby="turns-title" className="min-w-0">
          <h2 id="turns-title" className="text-lg font-bold">Tours</h2>
          <p className="mb-3 text-sm text-muted">Touche une fléchette pour la corriger : tous les scores suivants sont recalculés.</p>
          <div className="overflow-x-auto rounded-xl bg-surface" tabIndex={0} role="region" aria-labelledby="turns-title">
            <table className="w-full text-left">
              <thead className="text-sm">
                <tr className="border-b border-line">
                  <th scope="col" className="px-4 py-3 font-semibold text-muted">Tour</th>
                  {players.map((p, i) => (
                    <th key={i} scope="col" className="px-3 py-3 font-semibold">
                      <span className="flex items-center gap-2 whitespace-nowrap"><ColorDot color={p.color} />{p.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: roundCount }, (_, i) => roundCount - 1 - i).map((round) => (
                  <tr key={round} className="border-b border-line last:border-0">
                    <th scope="row" className="px-4 font-normal tabular-nums text-muted">{round + 1}</th>
                    {byPlayer.map((list, p) => {
                      const t = list[round];
                      return (
                        <td key={p} className="px-2 py-2">
                          {t && (
                            <div className="flex items-center gap-1 whitespace-nowrap">
                              {t.darts.map((d, di) => (
                                <button
                                  key={di}
                                  type="button"
                                  aria-label={`Corriger ${dartLabel(d)}, ${players[p].name}, tour ${round + 1}, fléchette ${di + 1}`}
                                  onClick={() => setEditing({ turn: t.idx, dart: di })}
                                  className={cn(
                                    'h-10 min-w-10 rounded-md px-1.5 text-sm tabular-nums hover:bg-raised',
                                    editing?.turn === t.idx && editing.dart === di && 'bg-primary text-on-primary hover:bg-primary'
                                  )}
                                >
                                  {dartLabel(d)}
                                </button>
                              ))}
                              <span className={cn('ml-2 text-sm font-semibold tabular-nums', t.bust && 'text-bad')}>
                                {t.bust ? 'Bust' : `reste ${t.after}`}
                              </span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function DartSlots({ darts }: { darts: Dart[] }) {
  return (
    <p className="mt-3 flex gap-2" aria-label={`Fléchettes du tour : ${darts.map(dartLabel).join(', ') || 'aucune'}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            'flex h-10 w-12 items-center justify-center rounded-md border font-semibold tabular-nums',
            darts[i] ? 'border-transparent bg-primary text-on-primary' : 'border-edge'
          )}
        >
          {darts[i] ? dartLabel(darts[i]) : ''}
        </span>
      ))}
    </p>
  );
}

function TurnNotice({ turn, name, next }: { turn?: TurnResult; name: string; next: string | null }) {
  const nextUp = next ? ` À ${next} de jouer.` : '';
  const total = turn ? turn.darts.reduce((sum, d) => sum + dartValue(d), 0) : 0;
  return (
    <p
      role="status"
      className={cn('min-h-12 rounded-lg px-4 py-3', turn?.bust ? 'bg-bad-soft font-semibold text-bad' : 'bg-surface')}
    >
      {!turn && (next ? `Au tour de ${next}.` : '')}
      {turn?.bust && `Bust ! ${name} reste à ${turn.after}.${nextUp}`}
      {turn && !turn.bust && `${name} marque ${total}, reste ${turn.after}.${nextUp}`}
    </p>
  );
}

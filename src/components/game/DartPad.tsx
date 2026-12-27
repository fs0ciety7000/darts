'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dartLabel, parseDart, type Dart, type Multiplier } from '@/lib/x01';

const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);
const MULTIPLIERS: { m: Multiplier; label: string }[] = [
  { m: 1, label: 'Simple' },
  { m: 2, label: 'Double' },
  { m: 3, label: 'Triple' },
];
const NAMES = { 1: '', 2: 'double ', 3: 'triple ' };
const KEY = 'h-12 rounded-lg bg-raised text-lg font-semibold tabular-nums hover:bg-line active:bg-line transition-colors sm:h-14';

export function DartPad({ onDart }: { onDart: (dart: Dart) => void }) {
  const [multiplier, setMultiplier] = useState<Multiplier>(1);
  const [typed, setTyped] = useState('');
  const [invalid, setInvalid] = useState(false);

  function send(dart: Dart) {
    onDart(dart);
    setMultiplier(1);
  }

  function submitTyped(e: React.FormEvent) {
    e.preventDefault();
    const dart = parseDart(typed);
    setInvalid(!dart);
    if (!dart) return;
    send(dart);
    setTyped('');
  }

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Multiplicateur" className="grid grid-cols-3 gap-1 rounded-xl border border-edge p-1">
        {MULTIPLIERS.map(({ m, label }) => (
          <button
            key={m}
            type="button"
            aria-pressed={multiplier === m}
            onClick={() => setMultiplier(m)}
            className={cn(
              'h-11 rounded-lg font-semibold transition-colors',
              multiplier === m ? 'bg-primary text-on-primary' : 'text-muted hover:text-ink'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-2">
        {NUMBERS.map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${NAMES[multiplier]}${n}`}
            className={KEY}
            onClick={() => send({ n, m: multiplier })}
          >
            {dartLabel({ n, m: multiplier })}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button type="button" className={KEY} onClick={() => send({ n: 0, m: 1 })}>Raté</button>
        <button type="button" className={KEY} onClick={() => send({ n: 25, m: 1 })}>25</button>
        <button type="button" className={KEY} onClick={() => send({ n: 25, m: 2 })}>Bull 50</button>
      </div>

      <form onSubmit={submitTyped} className="hidden gap-2 lg:flex">
        <input
          aria-label="Saisie au clavier"
          aria-invalid={invalid}
          aria-describedby="typed-help"
          value={typed}
          onChange={(e) => { setTyped(e.target.value); setInvalid(false); }}
          placeholder="T20, D16, 60…"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-lg border border-edge bg-bg px-3 placeholder:text-muted"
        />
        <Button type="submit" variant="outline">Valider</Button>
      </form>
      <p id="typed-help" role="status" className={cn('hidden text-sm lg:block', invalid ? 'text-bad' : 'text-muted')}>
        {invalid
          ? 'Aucune fléchette ne donne ce score.'
          : 'Au clavier : une fléchette puis Entrée.'}
      </p>
    </div>
  );
}

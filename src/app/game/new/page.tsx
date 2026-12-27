'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/ui/site-header';
import { cn, PLAYER_COLORS } from '@/lib/utils';
import type { GameMode } from '@/lib/utils';
import type { OutRule } from '@/lib/x01';

const MODES: { value: GameMode; label: string; hint: string }[] = [
  { value: 'X01', label: 'X01', hint: 'Descendre à zéro' },
  { value: 'CRICKET', label: 'Cricket', hint: 'Fermer 15 à 20 et le bull' },
  { value: 'SHANGHAI', label: 'Shanghai', hint: 'Une cible par tour, 20 tours' },
];
const START_SCORES = [301, 501, 701].map((s) => ({ value: s, label: String(s) }));
const OUT_RULES: { value: OutRule; label: string; hint: string }[] = [
  { value: 'double', label: 'Double', hint: 'Finir sur un double. Rester à 1 est un bust.' },
  { value: 'single', label: 'Libre', hint: 'Toute fléchette peut finir. On peut rester à 1.' },
];

interface PlayerSetup {
  id: number;
  name: string;
  color: string;
}

function Choices<T extends string | number>({ legend, name, value, options, onChange, big }: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
  big?: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-bold">{legend}</legend>
      <div className={cn('grid gap-2', options.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
        {options.map((o) => (
          <label
            key={o.value}
            className="cursor-pointer rounded-xl border border-edge p-3 transition-colors hover:bg-raised has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary sm:p-4"
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            <span className={cn('block', big ? 'score py-1 text-center text-4xl' : 'text-lg font-semibold')}>{o.label}</span>
            {o.hint && <span className="mt-1 block text-sm">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const newPlayer = (id: number): PlayerSetup => ({
  id,
  name: `Joueur ${id + 1}`,
  color: PLAYER_COLORS[id % PLAYER_COLORS.length].hex,
});

export default function NewGamePage() {
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>('X01');
  const [startScore, setStartScore] = useState(501);
  const [outRule, setOutRule] = useState<OutRule>('double');
  const [players, setPlayers] = useState<PlayerSetup[]>(() => [0, 1, 2, 3].map(newPlayer));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function addPlayer() {
    // Smallest free id, so default names and colours stay distinct after a removal.
    let id = 0;
    while (players.some((p) => p.id === id)) id++;
    setPlayers([...players, newPlayer(id)]);
  }

  function update(id: number, change: Partial<PlayerSetup>) {
    setPlayers(players.map((p) => (p.id === id ? { ...p, ...change } : p)));
  }

  async function startGame(e: React.FormEvent) {
    e.preventDefault();
    const entrants = players.map((p) => ({ name: p.name.trim(), color: p.color })).filter((p) => p.name);
    if (entrants.length === 0) return setError('Ajoute au moins un joueur.');
    // Results are stored by name: two identical names would overwrite each other.
    if (new Set(entrants.map((p) => p.name)).size < entrants.length) {
      return setError('Deux joueurs ont le même nom. Change l’un des deux.');
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, config: mode === 'X01' ? { startScore, outRule } : {}, players: entrants }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { id } = await res.json();
      router.push(`/game/${id}`);
    } catch {
      setError('La partie n’a pas pu être créée. Vérifie la connexion et réessaie.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <SiteHeader />
      <main>
        <h1 className="mb-8 text-4xl font-bold">Nouvelle partie</h1>
        <form onSubmit={startGame} className="space-y-8">
          <Choices legend="Mode de jeu" name="mode" value={mode} options={MODES} onChange={setMode} />
          {mode === 'X01' && (
            <>
              <Choices legend="Score de départ" name="start" value={startScore} options={START_SCORES} onChange={setStartScore} big />
              <Choices legend="Sortie" name="out" value={outRule} options={OUT_RULES} onChange={setOutRule} />
            </>
          )}

          <fieldset>
            <legend className="mb-3 text-lg font-bold">Joueurs, dans l&apos;ordre de passage</legend>
            <ul className="space-y-2">
              {players.map((p, i) => (
                <li key={p.id} className="rounded-xl bg-surface p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Nom du joueur ${i + 1}`}
                      value={p.name}
                      maxLength={20}
                      onChange={(e) => update(p.id, { name: e.target.value })}
                      onFocus={(e) => e.target.select()}
                      className="h-11 min-w-0 flex-1 rounded-lg border border-edge bg-bg px-3 text-lg font-semibold"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      aria-label={`Retirer ${p.name || `le joueur ${i + 1}`}`}
                      disabled={players.length <= 1}
                      onClick={() => setPlayers(players.filter((x) => x.id !== p.id))}
                    >
                      <X className="h-5 w-5" aria-hidden />
                    </Button>
                  </div>
                  <div role="radiogroup" aria-label={`Couleur de ${p.name || `joueur ${i + 1}`}`} className="mt-2 flex flex-wrap">
                    {PLAYER_COLORS.map((c) => (
                      <label key={c.hex} className="group flex h-9 w-9 cursor-pointer items-center justify-center" title={c.label}>
                        <input
                          type="radio"
                          name={`color-${p.id}`}
                          aria-label={c.label}
                          className="peer sr-only"
                          checked={p.color === c.hex}
                          onChange={() => update(p.id, { color: c.hex })}
                        />
                        <span
                          className="h-6 w-6 rounded-full outline-offset-2 peer-checked:outline-2 peer-checked:outline-ink peer-focus-visible:outline-3 peer-focus-visible:outline-primary"
                          style={{ backgroundColor: c.hex }}
                        />
                      </label>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            {players.length < 8 && (
              <Button variant="outline" type="button" onClick={addPlayer} className="mt-3">
                <Plus className="h-4 w-4" aria-hidden /> Ajouter un joueur
              </Button>
            )}
          </fieldset>

          {error && <p role="alert" className="rounded-lg bg-bad-soft px-4 py-3 font-semibold text-bad">{error}</p>}

          <Button type="submit" variant="primary" size="xl" className="w-full" disabled={loading}>
            {loading ? 'Création…' : 'Lancer la partie'}
          </Button>
        </form>
      </main>
    </div>
  );
}

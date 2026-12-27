'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Target } from 'lucide-react';
import { X01Board } from '@/components/game/X01Board';
import { CricketBoard } from '@/components/game/CricketBoard';
import { ShanghaiBoard } from '@/components/game/ShanghaiBoard';
import { PodiumReveal } from '@/components/game/PodiumReveal';
import { buttonVariants } from '@/components/ui/button-variants';
import type { RankedPlayer } from '@/lib/game';
import { getModeLabel } from '@/lib/utils';

interface GamePlayer {
  playerName: string;
  color: string;
  order: number;
  finishPosition: number | null;
  finalScore: number | null;
}

interface GameData {
  id: string;
  mode: string;
  config: { startScore?: number; outRule?: string };
  status: string;
  players: GamePlayer[];
}

export default function GamePage() {
  const { id: gameId } = useParams<{ id: string }>();
  const [game, setGame] = useState<GameData | null>(null);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<RankedPlayer[] | null>(null);

  useEffect(() => {
    fetch(`/api/games/${gameId}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: GameData) => {
        setGame(data);
        if (data.status === 'completed') {
          setResult(
            data.players
              .filter((p) => p.finishPosition !== null)
              .sort((a, b) => a.finishPosition! - b.finishPosition!)
              .map((p) => ({ name: p.playerName, color: p.color, position: p.finishPosition!, score: p.finalScore ?? 0 }))
          );
        }
      })
      .catch(() => setFailed(true));
  }, [gameId]);

  if (failed || !game) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        {failed ? (
          <>
            <h1 className="text-2xl font-bold">Partie introuvable</h1>
            <p className="text-muted">Elle a été supprimée, ou la connexion a échoué.</p>
            <Link href="/" className={buttonVariants({ variant: 'primary' })}>Retour à l&apos;accueil</Link>
          </>
        ) : (
          <p role="status" className="text-muted">Chargement de la partie…</p>
        )}
      </main>
    );
  }

  const players = [...game.players]
    .sort((a, b) => a.order - b.order)
    .map((p) => ({ name: p.playerName, color: p.color }));
  const outRule = game.config.outRule === 'single' ? 'single' : 'double';
  const board = { players, gameId, onSaved: setResult };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-4">
        <Link href="/" className="flex h-11 items-center gap-2 text-xl font-bold">
          <Target className="h-6 w-6 text-primary" aria-hidden /> Darts OCC
        </Link>
        <p className="text-muted">
          <span className="font-semibold text-ink">
            {getModeLabel(game.mode)}
            {game.mode === 'X01' && ` ${game.config.startScore ?? 501}`}
          </span>
          {game.mode === 'X01' && (outRule === 'double' ? ', sortie double' : ', sortie libre')}
        </p>
      </header>

      <main>
        {result?.length ? (
          <PodiumReveal ranking={result} mode={game.mode} />
        ) : (
          <>
            <h1 className="sr-only">Partie de {getModeLabel(game.mode)}</h1>
            {game.mode === 'X01' && <X01Board {...board} startScore={game.config.startScore ?? 501} outRule={outRule} />}
            {game.mode === 'CRICKET' && <CricketBoard {...board} />}
            {game.mode === 'SHANGHAI' && <ShanghaiBoard {...board} />}
          </>
        )}
      </main>
    </div>
  );
}

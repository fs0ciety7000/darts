'use client';
import { useState } from 'react';
import { Flag, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { saveResult, type RankedPlayer } from '@/lib/game';
import { savedGameKey } from '@/lib/use-saved-state';

interface FinishBarProps {
  gameId: string;
  ranking: RankedPlayer[];
  /** The game reached its natural end. */
  over: boolean;
  onUndo?: () => void;
  onSaved: (ranking: RankedPlayer[]) => void;
}

/** Undo and end-of-game controls. A result is only recorded once confirmed, so a mistyped winner can be undone. */
export function FinishBar({ gameId, ranking, over, onUndo, onSaved }: FinishBarProps) {
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function confirm() {
    setSaving(true);
    setFailed(false);
    try {
      await saveResult(gameId, ranking);
      localStorage.removeItem(savedGameKey(gameId));
      onSaved(ranking);
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  const undo = onUndo && (
    <Button variant="outline" onClick={onUndo} disabled={saving}>
      <Undo2 className="h-4 w-4" aria-hidden /> Annuler le coup
    </Button>
  );

  if (!over && !asking) {
    return (
      <div className="flex flex-wrap justify-between gap-2">
        {undo}
        <Button variant="ghost" onClick={() => setAsking(true)}>
          <Flag className="h-4 w-4" aria-hidden /> Terminer la partie
        </Button>
      </div>
    );
  }

  return (
    <section className="rounded-xl bg-raised p-5" aria-label="Fin de partie">
      <p className="text-2xl font-bold" role="status">
        {over ? `${ranking[0].name} remporte la partie` : 'Terminer maintenant ?'}
      </p>
      <p className="mt-1 text-muted">
        {over
          ? 'Vérifie le score, puis enregistre le résultat.'
          : `Le classement actuel sera enregistré, avec ${ranking[0].name} en tête.`}
      </p>
      {failed && (
        <p role="alert" className="mt-3 rounded-lg bg-bad-soft px-3 py-2 text-bad">
          Le résultat n&apos;a pas été enregistré. Vérifie la connexion et réessaie.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" onClick={confirm} disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer le résultat'}
        </Button>
        {over ? (
          undo
        ) : (
          <Button variant="outline" onClick={() => setAsking(false)} disabled={saving}>
            Continuer la partie
          </Button>
        )}
      </div>
    </section>
  );
}

export interface BoardPlayer {
  name: string;
  color: string;
}

export interface BoardProps {
  players: BoardPlayer[];
  gameId: string;
  onSaved: (ranking: RankedPlayer[]) => void;
}

export interface RankedPlayer extends BoardPlayer {
  position: number;
  score: number;
}

export function toRanking(players: BoardPlayer[], order: number[], scores: number[]): RankedPlayer[] {
  return order.map((idx, i) => ({ ...players[idx], position: i + 1, score: scores[idx] }));
}

export async function saveResult(gameId: string, ranking: RankedPlayer[]) {
  const res = await fetch(`/api/games/${gameId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'complete',
      results: ranking.map((r) => ({ playerName: r.name, finishPosition: r.position, finalScore: r.score })),
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

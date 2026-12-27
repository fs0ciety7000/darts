export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { db, games, gamePlayers } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { buttonVariants } from '@/components/ui/button-variants';
import { Avatar } from '@/components/ui/player';
import { SiteHeader } from '@/components/ui/site-header';
import { GAME_MODES, type GameMode } from '@/lib/utils';

async function buildLeaderboard(filterMode?: string) {
  try {
    const allCompleted = await db
      .select()
      .from(games)
      .where(eq(games.status, 'completed'));

    const relevantGames = filterMode
      ? allCompleted.filter((g) => g.mode === filterMode)
      : allCompleted;

    if (relevantGames.length === 0) return [];

    const allGp = await db.select().from(gamePlayers);

    type Stats = {
      playerName: string;
      color: string;
      totalGames: number;
      wins: number;
      podiums: number;
      winRate: number;
    };

    const statsMap = new Map<string, Stats>();

    for (const game of relevantGames) {
      const gp = allGp.filter((p) => p.gameId === game.id);
      for (const player of gp) {
        const key = player.playerName;
        if (!statsMap.has(key)) {
          statsMap.set(key, {
            playerName: key,
            color: player.color,
            totalGames: 0,
            wins: 0,
            podiums: 0,
            winRate: 0,
          });
        }
        const s = statsMap.get(key)!;
        s.totalGames++;
        s.color = player.color;

        if (player.finishPosition === 1) {
          s.wins++;
        }
        if (player.finishPosition !== null && player.finishPosition <= 3) {
          s.podiums++;
        }
      }
    }

    return Array.from(statsMap.values())
      .map((s) => ({
        ...s,
        winRate: s.totalGames > 0 ? Math.round((s.wins / s.totalGames) * 100) : 0,
      }))
      .sort((a, b) => b.wins - a.wins || b.winRate - a.winRate || b.totalGames - a.totalGames);
  } catch {
    return [];
  }
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const activeMode = (['X01', 'CRICKET', 'SHANGHAI'] as GameMode[]).includes(mode as GameMode)
    ? (mode as GameMode)
    : undefined;

  const leaderboard = await buildLeaderboard(activeMode);

  const tabs = [
    { label: 'Tous les modes', mode: undefined },
    ...(Object.keys(GAME_MODES) as GameMode[]).map((m) => ({ label: GAME_MODES[m].label, mode: m })),
  ];

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <SiteHeader current="/leaderboard" />
      <main>
        <h1 className="mb-6 text-4xl font-bold">Classement</h1>
        <nav aria-label="Filtrer par mode" className="mb-6 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.label}
              href={tab.mode ? `/leaderboard?mode=${tab.mode}` : '/leaderboard'}
              aria-current={tab.mode === activeMode ? 'page' : undefined}
              className={buttonVariants({ variant: tab.mode === activeMode ? 'primary' : 'outline' })}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        {leaderboard.length === 0 ? (
          <div className="py-12">
            <p className="mb-5 text-lg text-muted">Aucune partie terminée{activeMode ? ' dans ce mode' : ''}.</p>
            <Link href="/game/new" className={buttonVariants({ variant: 'primary' })}>Nouvelle partie</Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-surface" tabIndex={0} role="region" aria-label="Classement des joueurs">
            <table className="w-full text-right tabular-nums">
              <thead className="text-sm text-muted">
                <tr className="border-b border-line">
                  <th scope="col" className="py-3 pl-4 text-left font-semibold sm:pl-6">Joueur</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Victoires</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Réussite</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Podiums</th>
                  <th scope="col" className="px-4 py-3 font-semibold sm:pr-6">Parties</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((p, i) => (
                  <tr key={p.playerName} className="border-b border-line last:border-0">
                    <th scope="row" className="py-3 pl-4 text-left sm:pl-6">
                      <span className="flex items-center gap-3">
                        <span className="w-6 text-muted">{i + 1}</span>
                        <Avatar name={p.playerName} color={p.color} />
                        <span className="font-semibold whitespace-nowrap">{p.playerName}</span>
                      </span>
                    </th>
                    <td className="score px-4 text-4xl">{p.wins}</td>
                    <td className="px-4">{p.winRate} %</td>
                    <td className="px-4">{p.podiums}</td>
                    <td className="px-4 sm:pr-6">{p.totalGames}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

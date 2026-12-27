export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { db, games, gamePlayers } from '@/lib/db';
import { desc, eq, and, inArray } from 'drizzle-orm';
import { buttonVariants } from '@/components/ui/button-variants';
import { Dartboard } from '@/components/ui/dartboard';
import { GameRow } from '@/components/ui/game-row';
import { Avatar } from '@/components/ui/player';
import { SiteHeader } from '@/components/ui/site-header';

async function getRecentGames() {
  try {
    const recent = await db
      .select()
      .from(games)
      .orderBy(desc(games.startedAt))
      .limit(6);

    const withPlayers = await Promise.all(
      recent.map(async (g) => {
        const players = await db
          .select()
          .from(gamePlayers)
          .where(eq(gamePlayers.gameId, g.id))
          .orderBy(gamePlayers.order);
        return { ...g, players };
      })
    );
    return withPlayers;
  } catch {
    return [];
  }
}

async function getTopPlayers() {
  try {
    const completedGames = await db
      .select({ id: games.id })
      .from(games)
      .where(eq(games.status, 'completed'));
    const completedIds = completedGames.map((g) => g.id);
    if (completedIds.length === 0) return [];

    const winners = await db
      .select()
      .from(gamePlayers)
      .where(and(eq(gamePlayers.finishPosition, 1), inArray(gamePlayers.gameId, completedIds)));

    const counts = new Map<string, { name: string; color: string; wins: number }>();
    for (const p of winners) {
      const existing = counts.get(p.playerName);
      if (existing) existing.wins++;
      else counts.set(p.playerName, { name: p.playerName, color: p.color, wins: 1 });
    }
    return Array.from(counts.values())
      .sort((a, b) => b.wins - a.wins)
      .slice(0, 5);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [recentGames, topPlayers] = await Promise.all([getRecentGames(), getTopPlayers()]);

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden rounded-2xl bg-surface p-6 sm:p-10">
          <Dartboard className="absolute top-1/2 -right-20 hidden w-112 -translate-y-1/2 md:block" />
          <h1 className="max-w-[14ch] text-4xl font-bold text-balance sm:text-6xl">On joue à quoi ce soir ?</h1>
          <p className="mt-3 text-lg text-muted">X01, Cricket ou Shanghai, jusqu&apos;à 8 joueurs.</p>
          <Link href="/game/new" className={buttonVariants({ variant: 'primary', size: 'xl', className: 'mt-8' })}>
            Nouvelle partie
          </Link>
        </section>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section>
            <h2 className="text-2xl font-bold">Parties récentes</h2>
            {recentGames.length === 0 ? (
              <p className="mt-3 text-muted">Aucune partie pour l&apos;instant. Les prochaines apparaîtront ici.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {recentGames.map((g) => <GameRow key={g.id} game={g} />)}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-2xl font-bold">Meilleurs joueurs</h2>
            {topPlayers.length === 0 ? (
              <p className="mt-3 text-muted">Termine une partie pour lancer le classement.</p>
            ) : (
              <ol className="mt-2 divide-y divide-line">
                {topPlayers.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 py-3">
                    <Avatar name={p.name} color={p.color} />
                    <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
                    <span className="text-muted tabular-nums">{p.wins} victoire{p.wins > 1 ? 's' : ''}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

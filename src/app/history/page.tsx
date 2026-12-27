export const dynamic = 'force-dynamic';

import { db, games, gamePlayers } from '@/lib/db';
import { desc, eq } from 'drizzle-orm';
import { GameRow } from '@/components/ui/game-row';
import { SiteHeader } from '@/components/ui/site-header';
import { PrintButton } from '@/components/ui/print-button';

async function getAllGames() {
  try {
    const all = await db.select().from(games).orderBy(desc(games.startedAt));
    const withPlayers = await Promise.all(
      all.map(async (g) => {
        const players = await db
          .select()
          .from(gamePlayers)
          .where(eq(gamePlayers.gameId, g.id))
          .orderBy(gamePlayers.finishPosition);
        return { ...g, players };
      })
    );
    return withPlayers;
  } catch {
    return [];
  }
}

export default async function HistoryPage() {
  const allGames = await getAllGames();
  const sections = [
    { title: 'En cours', games: allGames.filter((g) => g.status === 'in_progress') },
    { title: 'Terminées', games: allGames.filter((g) => g.status === 'completed') },
  ].filter((s) => s.games.length > 0);

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <SiteHeader current="/history" />
      <main>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl font-bold">Historique</h1>
          {allGames.length > 0 && <PrintButton />}
        </div>
        {sections.length === 0 && <p className="text-muted">Aucune partie pour l&apos;instant.</p>}
        {sections.map((s) => (
          <section key={s.title} className="mb-10">
            <h2 className="text-2xl font-bold">
              {s.title} <span className="font-normal text-muted tabular-nums">{s.games.length}</span>
            </h2>
            <ul className="mt-2 divide-y divide-line">
              {s.games.map((g) => <GameRow key={g.id} game={g} />)}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}

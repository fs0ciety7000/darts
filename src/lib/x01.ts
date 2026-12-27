/**
 * X01 scoring engine. The list of turns is the only state: scores, busts and
 * finishes are always replayed from it, so correcting an old dart can never
 * leave a stale bust or remaining score behind.
 */

export type Multiplier = 1 | 2 | 3;
/** n: 0 (miss), 1-20 or 25 (bull). */
export interface Dart {
  n: number;
  m: Multiplier;
}
export interface Turn {
  player: number;
  darts: Dart[];
}
/** double: must finish on a double, 1 left is a bust. single: any dart finishes. */
export type OutRule = 'double' | 'single';

export interface TurnResult extends Turn {
  before: number;
  after: number;
  scored: number;
  bust: boolean;
  finished: boolean;
}

export interface X01State {
  turns: TurnResult[];
  scores: number[];
  /** Player indices, in finishing order. */
  finishers: number[];
  /** Points per 3 darts. */
  averages: number[];
  /** Next player to throw; null when the game is over. */
  current: number | null;
  /** Darts already thrown in the open turn. */
  openDarts: Dart[];
}

export const dartValue = (d: Dart) => d.n * d.m;

export function dartLabel(d: Dart) {
  if (d.n === 0) return '0';
  if (d.n === 25) return d.m === 2 ? 'Bull' : '25';
  return `${d.m === 3 ? 'T' : d.m === 2 ? 'D' : ''}${d.n}`;
}

function playTurn(turn: Turn, before: number, out: OutRule): TurnResult {
  let left = before;
  const used: Dart[] = [];
  for (const dart of turn.darts.slice(0, 3)) {
    used.push(dart);
    left -= dartValue(dart);
    const badFinish = out === 'double' && (left === 1 || (left === 0 && dart.m !== 2));
    if (left < 0 || badFinish) {
      return { ...turn, darts: used, before, after: before, scored: 0, bust: true, finished: false };
    }
    if (left === 0) break;
  }
  return { ...turn, darts: used, before, after: left, scored: before - left, bust: false, finished: left === 0 };
}

export function replay(start: number, playerCount: number, turns: Turn[], out: OutRule): X01State {
  const scores = Array<number>(playerCount).fill(start);
  const thrown = Array<number>(playerCount).fill(0);
  const finishers: number[] = [];

  const results = turns.map((turn) => {
    // Turns left over after a corrected finish no longer count.
    if (scores[turn.player] === 0) {
      return { ...turn, darts: [], before: 0, after: 0, scored: 0, bust: false, finished: false };
    }
    const result = playTurn(turn, scores[turn.player], out);
    scores[turn.player] = result.after;
    thrown[turn.player] += result.darts.length;
    if (result.finished) finishers.push(turn.player);
    return result;
  });

  const averages = scores.map((s, p) => (thrown[p] ? ((start - s) / thrown[p]) * 3 : 0));
  const over = finishers.length >= Math.max(1, playerCount - 1);

  let current: number | null = null;
  let openDarts: Dart[] = [];
  if (!over) {
    const last = results.at(-1);
    if (last && scores[last.player] > 0 && !last.bust && last.darts.length < 3) {
      current = last.player;
      openDarts = last.darts;
    } else {
      current = last ? (last.player + 1) % playerCount : 0;
      while (scores[current] === 0) current = (current + 1) % playerCount;
    }
  }

  return { turns: results, scores, finishers, averages, current, openDarts };
}

export function addDart(turns: Turn[], state: X01State, dart: Dart): Turn[] {
  if (state.current === null) return turns;
  if (state.openDarts.length === 0) return [...turns, { player: state.current, darts: [dart] }];
  return [...turns.slice(0, -1), { player: state.current, darts: [...state.openDarts, dart] }];
}

/** Removes the last dart that counted. */
export function undoDart(turns: Turn[], state: X01State): Turn[] {
  const last = state.turns.findLastIndex((t) => t.darts.length > 0);
  if (last < 0) return [];
  const darts = state.turns[last].darts.slice(0, -1);
  const kept = turns.slice(0, last);
  return darts.length ? [...kept, { player: turns[last].player, darts }] : kept;
}

export function replaceDart(turns: Turn[], turnIdx: number, dartIdx: number, dart: Dart): Turn[] {
  return turns.map((t, i) =>
    i === turnIdx ? { ...t, darts: t.darts.map((d, j) => (j === dartIdx ? dart : d)) } : t
  );
}

/** Finishers first, then the lowest remaining score. */
export function rankPlayers(state: X01State): number[] {
  const rest = state.scores
    .map((_, i) => i)
    .filter((i) => !state.finishers.includes(i))
    .sort((a, b) => state.scores[a] - state.scores[b]);
  return [...state.finishers, ...rest];
}

/** Reads "20", "D16", "T20", "bull", or a dart total such as "60". Null when no dart can score it. */
export function parseDart(input: string): Dart | null {
  const text = input.trim().toUpperCase();
  if (text === 'BULL') return { n: 25, m: 2 };
  const match = /^([DT]?)(\d{1,2})$/.exec(text);
  if (!match) return null;
  const n = Number(match[2]);
  if (match[1]) {
    const m = match[1] === 'D' ? 2 : 3;
    const valid = (n >= 1 && n <= 20) || (n === 25 && m === 2);
    return valid ? { n, m } : null;
  }
  if (n <= 20 || n === 25) return { n, m: 1 };
  if (n === 50) return { n: 25, m: 2 };
  if (n <= 40 && n % 2 === 0) return { n: n / 2, m: 2 };
  if (n <= 60 && n % 3 === 0) return { n: n / 3, m: 3 };
  return null;
}

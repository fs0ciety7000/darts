import test from 'node:test';
import assert from 'node:assert/strict';
import { addDart, parseDart, rankPlayers, replaceDart, replay, undoDart, type Dart, type OutRule, type Turn } from './x01.ts';

const d = (s: string): Dart => {
  const dart = parseDart(s);
  assert.ok(dart, `invalid dart ${s}`);
  return dart;
};
const solo = (...turns: string[]): Turn[] =>
  turns.map((t) => ({ player: 0, darts: t.split(' ').map(d) }));
const play = (turns: Turn[], out: OutRule = 'double', n = 1) => replay(301, n, turns, out);

function throwAll(n: number, darts: string[], out: OutRule = 'double') {
  let turns: Turn[] = [];
  for (const s of darts) turns = addDart(turns, play(turns, out, n), d(s));
  return turns;
}

test('correcting an early turn turns a later one into a bust, never "1 left"', () => {
  const turns = solo('T20 T20 20', 'T20 T20 0');
  assert.equal(play(turns).scores[0], 41);
  const state = play(replaceDart(turns, 0, 2, d('T20')));
  assert.equal(state.scores[0], 121);
  assert.equal(state.turns[1].bust, true);
});

test('correcting an early turn lifts a bust that no longer applies', () => {
  const turns = solo('T20 T20 T20', 'T20 T20 0');
  assert.equal(play(turns).turns[1].bust, true);
  const state = play(replaceDart(turns, 0, 2, d('0')));
  assert.equal(state.turns[1].bust, false);
  assert.equal(state.scores[0], 61);
});

test('double out: overshoot, 1 left and a single finish are busts', () => {
  const at = (last: string) => play(solo('T20 T20 T20', 'T19 14 D5', last)).turns[2];
  assert.equal(at('D20').finished, true);
  for (const last of ['T20', 'T13', '20 20']) {
    assert.equal(at(last).bust, true, last);
    assert.equal(at(last).after, 40, last);
  }
});

test('single out: 1 left is playable and any dart finishes', () => {
  const state = play(solo('T20 T20 T20', 'T20 T20 1'), 'single');
  assert.equal(state.finishers.length, 1);
  assert.equal(play(solo('T20 T20 T20', 'T20 T20'), 'single').scores[0], 1);
});

test('a bust ends the turn at once and passes to the next player', () => {
  const turns = throwAll(2, ['T20', 'T20', 'T20', '1', '1', '1', 'T20', 'T20']);
  const state = play(turns, 'double', 2);
  assert.equal(state.turns.at(-1)?.bust, true);
  assert.equal(state.scores[0], 121);
  assert.equal(state.current, 1);
});

test('finished players are skipped, and the game stops when one is left', () => {
  const win = ['T20', 'T20', 'T20', '0', '0', '0', '1', '0', '0', 'T20', 'T11', 'D14'];
  const turns = throwAll(3, win);
  const state = play(turns, 'double', 3);
  assert.deepEqual(state.finishers, [0]);
  assert.equal(state.current, 1);
  assert.deepEqual(rankPlayers(state), [0, 2, 1]);
  const next = throwAll(3, [...win, '0', '0', '0', '0', '0', '0']);
  assert.equal(play(next, 'double', 3).current, 1);

  const duel = throwAll(2, ['T20', 'T20', 'T20', '0', '0', '0', 'T20', 'T11', 'D14']);
  assert.equal(play(duel, 'double', 2).current, null);
});

test('undo reverts a finish, a bust and an empty game', () => {
  const duel = throwAll(2, ['T20', 'T20', 'T20', '0', '0', '0', 'T20', 'T11', 'D14']);
  const undone = undoDart(duel, play(duel, 'double', 2));
  const state = play(undone, 'double', 2);
  assert.equal(state.scores[0], 28);
  assert.equal(state.current, 0);
  assert.equal(state.openDarts.length, 2);
  assert.deepEqual(undoDart([], play([])), []);
});

test('turns made void by a corrected finish stop counting', () => {
  const turns = solo('T20 T20 T20', 'T20 T11 0', '0 0 D14');
  const state = play(replaceDart(turns, 1, 2, d('D14')));
  assert.equal(state.scores[0], 0);
  assert.deepEqual(state.finishers, [0]);
  assert.equal(state.turns[2].darts.length, 0);
});

test('parseDart accepts notation and totals, rejects impossible darts', () => {
  assert.deepEqual(parseDart('60'), { n: 20, m: 3 });
  assert.deepEqual(parseDart('d16'), { n: 16, m: 2 });
  assert.deepEqual(parseDart('50'), { n: 25, m: 2 });
  for (const bad of ['', '23', '59', '61', '180', 'T25', 'D0', '-1', 'x']) assert.equal(parseDart(bad), null, bad);
});

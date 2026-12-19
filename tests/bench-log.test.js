// The bench event log (module 4's "Live telemetry" console) is a small store outside React state, so that a new line
// re-renders only the console and not the whole app. These tests read it through the hook, the way the console does.
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { benchLogPush, benchLogStart, useBenchLog } from '../src/core/bench-log.js';

const lines = () => {
  let out;
  const Probe = () => { out = useBenchLog(); return null; };
  renderToStaticMarkup(React.createElement(Probe));
  return out;
};

afterEach(() => vi.useRealTimers());

describe('bench log store', () => {
  it('starts a fresh log with the status line', () => {
    benchLogStart('bench online');
    expect(lines()).toHaveLength(1);
    expect(lines()[0]).toMatchObject({ k: 'tick', m: 'bench online' });
  });

  it('stamps each line with the time since the bench came up (T+ seconds, one decimal)', () => {
    vi.useFakeTimers(); vi.setSystemTime(1_700_000_000_000);
    benchLogStart('up');
    vi.setSystemTime(1_700_000_000_000 + 12_340);
    benchLogPush('evt', 'SET band → FM');
    vi.setSystemTime(1_700_000_000_000 + 125_000);
    benchLogPush('tick', 'status');
    expect(lines().map((l) => l.t)).toEqual(['T+0000.0s', 'T+0012.3s', 'T+0125.0s']);
    expect(lines()[1]).toMatchObject({ k: 'evt', m: 'SET band → FM' });
  });

  it('keeps the newest 60 lines, oldest first', () => {
    benchLogStart('first');
    for (let i = 1; i <= 100; i++) benchLogPush('evt', 'line ' + i);
    const l = lines();
    expect(l).toHaveLength(60);
    expect(l[0].m).toBe('line 41');
    expect(l[59].m).toBe('line 100');
  });

  it('replaces the array instead of changing it, so React can compare snapshots by identity', () => {
    benchLogStart('a');
    const a = lines();
    benchLogPush('evt', 'b');
    const b = lines();
    expect(b).not.toBe(a);
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(2);
    expect(lines()).toBe(b);   // unchanged between pushes: the same array, so no re-render
  });

  it('starting again drops the old lines', () => {
    benchLogStart('one');
    benchLogPush('evt', 'x');
    benchLogStart('two');
    expect(lines().map((l) => l.m)).toEqual(['two']);
  });
});

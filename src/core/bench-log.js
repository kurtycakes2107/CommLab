// Bench event log: the "Live telemetry" console in module 4 (Link Lab).
//
// It lives outside React state on purpose. The log gets a new line every two seconds and another one whenever a bench
// parameter changes. Kept as App state, every line re-rendered the whole app (header, navigation and every mounted
// module). As a small store, only the component that shows the log (through useBenchLog) re-renders.
import * as React from 'react';

var LIMIT = 60;
var lines = [],
  t0 = Date.now(),
  subscribers = new Set();

function emit() {
  subscribers.forEach(function (f) {
    return f();
  });
}

// Add a line. kind 'tick' = periodic status, 'evt' = a bench parameter changed (shown in amber).
export function benchLogPush(kind, text) {
  var t = 'T+' + ((Date.now() - t0) / 1000).toFixed(1).padStart(6, '0') + 's';
  lines = lines.slice(-(LIMIT - 1)).concat([{
    k: kind,
    m: text,
    t: t
  }]);
  emit();
}

// Start a new log; the T+ times count from here. Called when the bench comes up.
export function benchLogStart(text) {
  lines = [];
  t0 = Date.now();
  benchLogPush('tick', text);
}
function subscribe(f) {
  subscribers.add(f);
  return function () {
    subscribers.delete(f);
  };
}
function snapshot() {
  return lines;
}

// The current lines (oldest first). The array is replaced, never mutated, so it is a valid snapshot for React.
export function useBenchLog() {
  return React.useSyncExternalStore(subscribe, snapshot, snapshot);
}

// Self-check for date helpers: `npm test`
import assert from 'node:assert/strict';
import { daysBetween, formatDate, parseISODate } from './dates.ts';

assert.equal(parseISODate('2026-02-30'), null, 'rejects impossible dates');
assert.equal(parseISODate('12/01/2026'), null, 'rejects non-ISO input');
assert.equal(parseISODate('2026-03-01')?.getDate(), 1, 'parses as local date, no UTC shift');
assert.equal(daysBetween('2026-01-01', '2026-01-31'), 30);
assert.equal(daysBetween('2026-01-31', '2026-01-01'), -30, 'future start is negative, not abs()');
assert.equal(daysBetween('2026-03-07', '2026-03-09'), 2, 'stable across DST change');
assert.equal(formatDate('bad'), '—');
console.log('dates: all checks passed');

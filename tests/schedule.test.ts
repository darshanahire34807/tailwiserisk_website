import { describe, expect, it } from 'vitest';
import { isLive, showScheduled } from '../src/lib/schedule';

describe('scheduled publishing', () => {
  const d = (s: string) => new Date(s);
  it('an article goes live at 00:00 UTC on its date', () => {
    expect(isLive(d('2026-12-03'), d('2026-12-02T23:59:59Z'))).toBe(false);
    expect(isLive(d('2026-12-03'), d('2026-12-03T00:00:00Z'))).toBe(true);
    // the 03:00 UTC daily rebuild picks it up
    expect(isLive(d('2026-12-03'), d('2026-12-03T03:00:00Z'))).toBe(true);
  });
  it('past and today are live, future is not (as of 30 Nov 2026)', () => {
    const now = d('2026-11-30T03:00:00Z');
    expect(isLive(d('2026-11-24'), now)).toBe(true);
    expect(isLive(d('2026-11-30'), now)).toBe(true);
    expect(isLive(d('2026-12-03'), now)).toBe(false);
    expect(isLive(d('2026-12-17'), now)).toBe(false);
  });
  it('scheduled articles are hidden in builds, shown in dev unless HIDE_SCHEDULED=1', () => {
    expect(showScheduled({ DEV: false })).toBe(false);
    expect(showScheduled({ DEV: true })).toBe(true);
    expect(showScheduled({ DEV: true, HIDE_SCHEDULED: '1' })).toBe(false);
  });
});

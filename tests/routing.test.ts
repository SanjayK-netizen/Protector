import { describe, expect, it } from 'vitest';
import { formatHash, parseHash } from '../src/lib/routing';

describe('App routing', () => {
  it('round-trips the supported pages', () => {
    for (const page of ['dashboard', 'inspect', 'compare', 'session', 'history', 'limitations'] as const) {
      expect(parseHash(formatHash({ page }))).toEqual({ page });
    }
  });

  it('parses comparison and session routes while redirecting unknown routes', () => {
    expect(parseHash('#/compare')).toEqual({ page: 'compare', scenarioId: undefined });
    expect(parseHash('#/session')).toEqual({ page: 'session' });
    expect(parseHash('#/unknown')).toEqual({ page: 'dashboard' });
  });

  it('round-trips scenario links', () => {
    const route = { page: 'compare', scenarioId: 'SCEN-10' } as const;
    expect(parseHash(formatHash(route))).toEqual(route);
    expect(parseHash('#/inspect?scenario=SCEN-05')).toEqual({
      page: 'inspect',
      scenarioId: 'SCEN-05',
    });
  });
});

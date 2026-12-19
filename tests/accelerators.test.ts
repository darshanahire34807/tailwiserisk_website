import { describe, expect, it } from 'vitest';
import { ACCELERATORS, repoSlug } from '../src/data/accelerators';

describe('accelerators registry', () => {
  it('every entry is well formed', () => {
    const ids = new Set<string>();
    for (const a of ACCELERATORS) {
      expect(a.id, 'id must be lowercase-hyphenated').toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(ids.has(a.id), `duplicate id ${a.id}`).toBe(false);
      ids.add(a.id);
      expect(a.title.trim().length).toBeGreaterThan(0);
      expect(a.summary.trim().length).toBeGreaterThan(0);
      if (a.repo) {
        expect(a.repo, `${a.id}: repo must be https://github.com/<owner>/<repo>`).toMatch(
          /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/,
        );
      }
      if (a.status === 'available') expect(a.repo, `${a.id}: an available accelerator needs its repo link`).toBeTruthy();
      if (a.docs) expect(a.docs).toMatch(/^https:\/\//);
    }
  });

  it('shows owner/repo from a GitHub URL', () => {
    expect(repoSlug('https://github.com/user/frtb-engine')).toBe('user/frtb-engine');
    expect(repoSlug('https://github.com/user/frtb-engine/')).toBe('user/frtb-engine');
    expect(repoSlug('https://github.com/user/frtb-engine.git')).toBe('user/frtb-engine');
  });
});

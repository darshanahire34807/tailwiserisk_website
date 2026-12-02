/**
 * Builds the site twice, with FLAGS.servicesEnabled forced off and on, and checks:
 *  - off: no commercial language anywhere in the built HTML/XML (nav says "Expertise")
 *  - on:  nav says "Services", pillars show engagement types, Contact offers "Discuss a project"
 * Each build takes a few seconds; the builds write to temporary folders, not dist/.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const astroBin = join(root, 'node_modules', 'astro', 'bin', 'astro.mjs');

/** Commercial language that must not appear while servicesEnabled is false. */
const BANNED: RegExp[] = [
  /\bour services\b/i,
  /\bservices?\b/i,
  /\bengage us\b/i,
  /\bengagement types?\b/i,
  /\bhir(?:e|es|ed|ing)\b/i,
  /\bbook a call\b/i,
  /\bdiscuss a project\b/i,
  /\bpricing\b/i,
];
/** Technical (non-commercial) uses of "pricing" that are allowed. */
const ALLOWED_PHRASES = [/pricing and curve construction/gi, /pricing models/gi, /options pricing and the greeks/gi];

function build(servicesEnabled: boolean): string {
  const outDir = mkdtempSync(join(tmpdir(), `tailwise-services-${servicesEnabled ? 'on' : 'off'}-`));
  execFileSync(process.execPath, [astroBin, 'build', '--outDir', outDir], {
    cwd: root,
    env: { ...process.env, SERVICES_ENABLED: servicesEnabled ? '1' : '0', ASTRO_TELEMETRY_DISABLED: '1' },
    stdio: 'pipe',
  });
  return outDir;
}

function pages(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== '_astro') out.push(...pages(p));
    } else if (/\.(html|xml)$/.test(name)) out.push(p);
  }
  return out;
}

/** Visible text and attribute values; scripts and styles removed. */
function text(file: string): string {
  return readFileSync(file, 'utf8')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
}

let offDir = '';
let onDir = '';

beforeAll(() => {
  offDir = build(false);
  onDir = build(true);
}, 240_000);

afterAll(() => {
  for (const d of [offDir, onDir]) if (d) rmSync(d, { recursive: true, force: true });
});

function bannedHits(dir: string): string[] {
  const hits: string[] = [];
  for (const file of pages(dir)) {
    let t = text(file);
    for (const a of ALLOWED_PHRASES) t = t.replace(a, ' ');
    for (const re of BANNED) {
      const m = t.match(re);
      if (m) hits.push(`${file.slice(dir.length)}: "${m[0]}"`);
    }
  }
  return hits;
}

describe('servicesEnabled = false', () => {
  it('contains none of the banned commercial words', () => {
    expect(bannedHits(offDir)).toEqual([]);
  });

  it('control: the same check does find commercial words in the true build', () => {
    expect(bannedHits(onDir).length).toBeGreaterThan(0);
  });

  it('labels the page Expertise and keeps Contact non-commercial', () => {
    const exp = text(join(offDir, 'expertise', 'index.html'));
    expect(exp).toMatch(/>Expertise</);
    expect(exp).toMatch(/Areas we work in/);
    const contact = text(join(offDir, 'contact', 'index.html'));
    expect(contact).toMatch(/Questions, corrections and collaboration/);
    expect(contact).not.toMatch(/Discuss a project/);
  });
});

describe('servicesEnabled = true', () => {
  it('switches the nav label to Services', () => {
    const home = text(join(onDir, 'index.html'));
    expect(home).toMatch(/href="\/expertise\/"[^>]*>\s*Services\s*</);
  });

  it('shows engagement types on every pillar', () => {
    const exp = text(join(onDir, 'expertise', 'index.html'));
    expect(exp.match(/Engagement types/g)?.length).toBe(3);
    for (const e of ['Project-based analytics', 'Fixed-scope validation', 'Advisory retainers and training']) {
      expect(exp).toContain(e);
    }
  });

  it('adds "Discuss a project" to the contact topics', () => {
    const contact = text(join(onDir, 'contact', 'index.html'));
    expect(contact).toMatch(/<option value="Discuss a project">/);
  });
});

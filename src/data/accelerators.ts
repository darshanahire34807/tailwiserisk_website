/**
 * Accelerators: open-source code repositories, listed on /tools#accelerators.
 *
 * To save a new accelerator, add an entry to ACCELERATORS below and push. That is all.
 * - `repo` is the GitHub URL. Leave it out while the repository is private: the card
 *   then shows "Repository opens on release" instead of a link.
 * - Set `status: 'available'` once the repository is public and usable.
 * tests/accelerators.test.ts checks every entry (GitHub URL format, unique ids, status).
 *
 * Example (copy, then edit):
 *
 *   {
 *     id: 'frtb-sbm-engine',
 *     title: 'FRTB SBM engine',
 *     summary: 'Delta, vega and curvature capital under the three correlation scenarios, with tests.',
 *     area: 'Market Risk & FRTB',
 *     status: 'available',
 *     repo: 'https://github.com/<github-user>/<repository>',
 *     language: 'Python',
 *     licence: 'MIT',
 *   },
 */

export type AcceleratorArea =
  | 'Market Risk & FRTB'
  | 'Counterparty Credit Risk & CVA'
  | 'Model Validation'
  | 'Regulatory Capital'
  | 'Market Data';

export type AcceleratorStatus = 'available' | 'in-development';

export interface Accelerator {
  /** Short unique id (lowercase, hyphens), used as the card anchor. */
  id: string;
  title: string;
  /** One sentence: what it does. */
  summary: string;
  area: AcceleratorArea;
  status: AcceleratorStatus;
  /** GitHub repository URL, e.g. https://github.com/user/repo. Omit while private. */
  repo?: string;
  /** Optional documentation or demo link. */
  docs?: string;
  /** Main language, e.g. Python. */
  language?: string;
  /** Licence, e.g. MIT, Apache-2.0. */
  licence?: string;
}

export const ACCELERATORS: Accelerator[] = [];

/** "owner/repo" from a GitHub URL, for display. */
export function repoSlug(url: string): string {
  return url.replace(/^https:\/\/github\.com\//, '').replace(/\/+$/, '').replace(/\.git$/, '');
}

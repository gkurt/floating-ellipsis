import { describe, expect, it } from 'bun:test';
import { fade, fadeMasks } from '#src/fade.ts';
import { markStyleFor } from '#src/marks.ts';
import { DEFAULTS } from '#src/options.ts';

/** A gradient's stops, in order: alpha, and where. */
const stops = (mask: string) =>
  [...mask.matchAll(/rgba\(0,0,0,([\d.]+)\) ([^,]+(?:,[^,)]+\))?)/g)].map((m) => ({ alpha: Number(m[1]), at: m[2]! }));
const alphas = (mask: string) => stops(mask).map((s) => s.alpha);

describe('fadeMasks', () => {
  it('fades the piece beside a cut alone when it is as long as the fade, to nothing at the cut', () => {
    const m = fadeMasks(32, [40], [50]);
    expect(alphas(m.before[0]!)[0]).toBe(1);
    expect(alphas(m.before[0]!).at(-1)).toBe(0);
    expect(stops(m.before[0]!).at(-1)!.at).toBe('max(0%, 100% - 0px)');
    expect(alphas(m.after[0]!)[0]).toBe(0);
    expect(alphas(m.after[0]!).at(-1)).toBe(1);
    expect(m.runs).toEqual(['', '']);
  });

  it('carries on into the run beyond a short piece, meeting it at the same alpha', () => {
    const m = fadeMasks(32, [8], [16]);
    expect(alphas(m.runs[0]!).at(-1)).toBe(alphas(m.before[0]!)[0]);
    expect(alphas(m.runs[0]!)[0]).toBe(1);
    expect(stops(m.runs[0]!)[0]!.at).toBe('max(0%, 100% - 24px)');
    expect(alphas(m.runs[1]!)[0]).toBe(alphas(m.after[0]!).at(-1));
    expect(alphas(m.runs[1]!).at(-1)).toBe(1);
    expect(stops(m.runs[1]!).at(-1)!.at).toBe('min(100%, 16px)');
  });

  it('grows more opaque away from the cut, faster than a straight ramp', () => {
    const m = fadeMasks(60, [60], [60]);
    const out = alphas(m.after[0]!);
    for (let i = 1; i < out.length; i++) expect(out[i]!).toBeGreaterThan(out[i - 1]!);
    // Halfway, the text is a quarter opaque.
    expect(stops(m.after[0]!).find((s) => s.at === 'min(100%, 30px)')!.alpha).toBe(0.25);
  });

  it('gives each end of a run between two cuts at most half of it', () => {
    const m = fadeMasks(20, [10, 10], [10, 10]);
    expect(m.runs[1]).toContain('min(50%, 10px)');
    expect(m.runs[1]).toContain('max(50%, 100% - 10px)');
  });

  it('runs right to left in right-to-left text', () => {
    expect(fadeMasks(10, [10], [10], true).before[0]).toStartWith('linear-gradient(to left,');
  });

  it('masks nothing with no cut or no length', () => {
    expect(fadeMasks(10, [], [])).toEqual({ runs: [''], before: [], after: [] });
    expect(fadeMasks(0, [5], [5])).toEqual({ runs: ['', ''], before: [''], after: [''] });
  });
});

describe('fade', () => {
  it('draws no marks, whatever the ellipsis', () => {
    expect(markStyleFor({ ...DEFAULTS, ellipsis: '…', fade: fade('2em') })).toBe('');
    expect(markStyleFor({ ...DEFAULTS, ellipsis: { shape: 'bullet' }, fade: fade(24) })).toBe('');
    expect(markStyleFor({ ...DEFAULTS, ellipsis: '...', fade: null })).toBe('...');
  });

  it("fades as wide as the font's '…' unless given a length", () => {
    expect(fade().length).toBeNull();
    expect(fade('2em').length).toBe('2em');
  });
});

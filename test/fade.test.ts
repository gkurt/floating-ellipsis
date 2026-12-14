import { describe, expect, it } from 'bun:test';
import { fade, fadeMasks } from '#src/fade.ts';
import { markStyleFor } from '#src/marks.ts';
import { DEFAULTS } from '#src/options.ts';

describe('fadeMasks', () => {
  it('fades the piece beside a cut alone when it is as long as the fade', () => {
    const m = fadeMasks(32, [40], [50]);
    expect(m.before).toEqual(['linear-gradient(to right, rgba(0,0,0,1) max(0%, 100% - 32px), transparent)']);
    expect(m.after).toEqual(['linear-gradient(to right, transparent, rgba(0,0,0,1) min(100%, 32px))']);
    expect(m.runs).toEqual(['', '']);
  });

  it('carries on into the run beyond a short piece, meeting it at the same alpha', () => {
    const m = fadeMasks(32, [8], [16]);
    expect(m.before[0]).toBe('linear-gradient(to right, rgba(0,0,0,0.25) max(0%, 100% - 32px), transparent)');
    expect(m.runs[0]).toBe('linear-gradient(to right, #000 0%, #000 max(0%, 100% - 24px), rgba(0,0,0,0.25) 100%)');
    expect(m.after[0]).toBe('linear-gradient(to right, transparent, rgba(0,0,0,0.5) min(100%, 32px))');
    expect(m.runs[1]).toBe('linear-gradient(to right, rgba(0,0,0,0.5) 0%, #000 min(100%, 16px), #000 100%)');
  });

  it('gives each end of a run between two cuts at most half of it', () => {
    const m = fadeMasks(20, [10, 10], [10, 10]);
    expect(m.runs[1]).toBe(
      'linear-gradient(to right, rgba(0,0,0,0.5) 0%, #000 min(50%, 10px), #000 max(50%, 100% - 10px), rgba(0,0,0,0.5) 100%)',
    );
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
});

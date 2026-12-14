import { describe, expect, it } from 'vitest';
import { fade } from '#src/fade.ts';
import type { Elide } from '#src/index.ts';
import { fontOf, measure } from '#src/metrics.ts';
import { FONTS, PROSE, box, expectConsistent, expectFits, expectFlush, make, sweep } from './helpers.ts';

const alphaOf = (color: string) => {
  if (color === 'transparent') return 0;
  const parts = /rgba?\(([^)]*)\)/
    .exec(color)![1]!
    .split(/[\s,/]+/)
    .filter(Boolean);
  return parts.length > 3 ? Number(parts[3]) : 1;
};

/** The piece kept before an ellipsis, in its join. */
const beforeOf = (ellipsis: Element) => ellipsis.parentElement!.querySelector('[data-fp-before]')!;

/** The alphas at the ends of an element's mask, from its first and last color stop. */
function maskEnds(el: Element): [number, number] | null {
  const mask = getComputedStyle(el).maskImage;
  if (!mask || mask === 'none') return null;
  const colors = mask.match(/rgba?\([^)]*\)|transparent/g)!;
  return [alphaOf(colors[0]), alphaOf(colors.at(-1)!)];
}

/** How far the fade before cut `j` reaches back from it: the piece beside it, and the faded end of the run before that. */
function fadedBefore(t: Elide, j: number): number {
  const join = t.ellipses[j]!.parentElement!;
  const before = join.querySelector('[data-fp-before]')!;
  const run = join.previousElementSibling!;
  const mask = getComputedStyle(run).maskImage;
  const tail = /100% - ([\d.]+)px/.exec(mask);
  return before.getBoundingClientRect().width + (tail ? Number(tail[1]) : 0);
}

describe.each(FONTS)('fade, in %s', (font) => {
  it('stands in for the ellipsis with no marks, fitting as it does', () => {
    const t = make(box(PROSE, `font:${font}`), { fade: fade('2em'), position: 'middle', ellipsis: '[…]' });
    for (const w of sweep(t, 120, 420, 13)) {
      expectFits(t);
      expectConsistent(t);
      expect(t.state.truncated, `${w}px`).toBe(true);
      expect(t.ellipsisElement.querySelectorAll('[data-fp-mark]'), `${w}px`).toHaveLength(0);
    }
  });

  it.each(['end', 'middle', 'start'] as const)('fades out into a cut at the %s, and in after it, over its length', (position) => {
    const t = make(box(PROSE, `font:${font}`), { fade: fade('2em'), position });
    const length = 2 * parseFloat(getComputedStyle(t.element).fontSize);
    for (const w of sweep(t, 140, 420, 17)) {
      expectFits(t);
      const join = t.ellipsisElement.parentElement!;
      const before = join.querySelector('[data-fp-before]')!;
      const after = join.querySelector('[data-fp-after]')!;
      if (position !== 'start') {
        expect(maskEnds(before)?.[1], `${w}px`).toBe(0);
        // The run before the piece fades to where the piece starts.
        const run = maskEnds(join.previousElementSibling!);
        if (run) expect(run[1], `${w}px`).toBeCloseTo(maskEnds(before)![0], 2);
        expect(fadedBefore(t, 0), `${w}px`).toBeCloseTo(length, -0.5);
      }
      if (position !== 'end') {
        expect(maskEnds(after)?.[0], `${w}px`).toBe(0);
        const run = maskEnds(join.nextElementSibling!);
        if (run) expect(run[0], `${w}px`).toBeCloseTo(maskEnds(after)![1], 2);
      }
    }
  });
  it('leaves two ellipses of room in a cut inside the text, ending lines flush', () => {
    const t = make(box(PROSE, `font:${font}`), { fade: fade('2em'), position: 'middle' });
    const cs = getComputedStyle(t.element);
    const two = 2 * measure(fontOf(cs), '…').advance;
    const most = two + 2 * 0.75 * parseFloat(cs.fontSize);
    for (const w of sweep(t, 140, 420, 11)) {
      expectFits(t);
      expectFlush(t);
      const join = t.ellipsisElement.parentElement!;
      const room =
        join.querySelector('[data-fp-after]')!.getBoundingClientRect().left - beforeOf(t.ellipsisElement).getBoundingClientRect().right;
      // (Box to box: the glyphs' side bearings are within a pixel or so.)
      expect(room, `${w}px`).toBeGreaterThan(two - 2);
      expect(room, `${w}px`).toBeLessThan(most + 2);
    }
  });

  it('keeps a cut at the end close to the text', () => {
    const t = make(box(PROSE, `font:${font}`), { fade: fade('2em'), justify: false });
    const margin = parseFloat(t.ellipsisElement.style.marginLeft || '0');
    expect(margin).toBeLessThan(0.5 * parseFloat(getComputedStyle(t.element).fontSize));
  });
});

describe('fade', () => {
  /** The pieces of the line with a mask on, once the pass due has run (reading the state runs it). */
  const masked = (t: Elide) =>
    t.state.lines > 0 ? [...t.element.querySelectorAll('[data-fp-text] *')].filter((el) => maskEnds(el) !== null) : [];

  it('masks nothing while the text fits, nor once it is turned off', () => {
    const t = make(box('Short', 'width:300px'), { fade: fade('2em') });
    expect(t.truncated).toBe(false);
    expect(masked(t)).toHaveLength(0);
    t.element.style.width = '20px';
    t.refresh();
    expect(t.truncated).toBe(true);
    expect(masked(t).length).toBeGreaterThan(0);
    t.update({ fade: null });
    expect(t.state.truncated).toBe(true);
    expect(masked(t)).toHaveLength(0);
    expect(t.ellipsisElement.querySelectorAll('[data-fp-mark]').length).toBeGreaterThan(0);
  });

  it('follows a new length while the cut stays', () => {
    const t = make(box(PROSE), { fade: fade('1em'), position: 'middle' });
    const cut = t.state.hidden;
    const before = getComputedStyle(beforeOf(t.ellipsisElement)).maskImage;
    t.update({ fade: fade('3em') });
    expect(t.state.hidden).toEqual(cut);
    expect(getComputedStyle(beforeOf(t.ellipsisElement)).maskImage).not.toBe(before);
  });

  it('takes the masks off while expanded, and puts them back', () => {
    const t = make(box(PROSE), { fade: fade('2em'), position: 'middle' });
    const n = masked(t).length;
    expect(n).toBeGreaterThan(0);
    t.expand();
    expect(masked(t)).toHaveLength(0);
    t.collapse();
    expect(t.state.truncated).toBe(true);
    expect(masked(t)).toHaveLength(n);
  });

  it('fades towards the left in right-to-left text', () => {
    const el = box('هذا نص عربي طويل جدا يجب أن يتلاشى عند نهاية السطر', 'width:120px');
    el.dir = 'rtl';
    const t = make(el, { fade: fade('2em') });
    expect(t.truncated).toBe(true);
    expect(getComputedStyle(beforeOf(t.ellipsisElement)).maskImage).toContain('to left');
  });

  it('fades on every line holding a cut', () => {
    const t = make(box(PROSE, 'width:180px'), { fade: fade('2em'), lines: 3, position: [0.3, 0.7] });
    expectFits(t);
    expectConsistent(t);
    expect(t.ellipses).toHaveLength(2);
    for (const e of t.ellipses) {
      expect(maskEnds(beforeOf(e))?.[1]).toBe(0);
      expect(maskEnds(e.parentElement!.querySelector('[data-fp-after]')!)?.[0]).toBe(0);
    }
  });
});

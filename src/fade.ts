/**
 * Fades (`floating-ellipsis/fade`): text that fades into its cuts in place
 * of ellipses. The fade is `length` long on each side of a cut: the piece
 * kept beside the cut (in its join) takes the part of it nearest the cut,
 * and the visible run beyond that piece the rest, so the two meet at the
 * same alpha.
 */
import type { Length } from './marks.ts';
import type { Fade, FadeMasks } from './options.ts';

/**
 * For the `fade` option: the text before each cut fades out over `length`
 * (px, or a string like '2em'), and the text after it fades in, in place of
 * an ellipsis.
 */
export function fade(length: Length): Fade {
  return { length, masks: fadeMasks };
}

const num = (n: number) => String(Math.round(n * 1000) / 1000);
const alpha = (a: number) => `rgba(0,0,0,${num(Math.min(1, Math.max(0, a)))})`;

/**
 * The masks for text with `before.length` cuts, each fading over `length` px:
 * `before[j]` and `after[j]` are the widths of the pieces either side of cut
 * `j`. Gradients run along the inline direction, right to left with `rtl`.
 */
export function fadeMasks(length: number, before: readonly number[], after: readonly number[], rtl = false): FadeMasks {
  const m = before.length;
  const out: FadeMasks = { runs: [], before: [], after: [] };
  if (!(length > 0) || m === 0) {
    out.runs = Array.from({ length: m + 1 }, () => '');
    out.before = Array.from({ length: m }, () => '');
    out.after = Array.from({ length: m }, () => '');
    return out;
  }
  const to = rtl ? 'to left' : 'to right';
  const px = num(length);
  for (let j = 0; j < m; j++) {
    out.before.push(`linear-gradient(${to}, ${alpha(before[j]! / length)} max(0%, 100% - ${px}px), transparent)`);
    out.after.push(`linear-gradient(${to}, transparent, ${alpha(after[j]! / length)} min(100%, ${px}px))`);
  }
  for (let r = 0; r <= m; r++) {
    // What of the fade the pieces in the joins either side don't cover.
    const head = r > 0 ? length - after[r - 1]! : 0;
    const tail = r < m ? length - before[r]! : 0;
    if (head <= 0 && tail <= 0) {
      out.runs.push('');
      continue;
    }
    // A run faded at both ends gives each end at most half of it.
    const half = head > 0 && tail > 0;
    const start = head > 0 ? [`${alpha(1 - head / length)} 0%`, `#000 min(${half ? '50%' : '100%'}, ${num(head)}px)`] : ['#000 0%'];
    const end = tail > 0 ? [`#000 max(${half ? '50%' : '0%'}, 100% - ${num(tail)}px)`, `${alpha(1 - tail / length)} 100%`] : ['#000 100%'];
    out.runs.push(`linear-gradient(${to}, ${[...start, ...end].join(', ')})`);
  }
  return out;
}

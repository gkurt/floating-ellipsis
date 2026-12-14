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
 * For the `fade` option: in place of an ellipsis, the text before each cut
 * fades out and the text after it fades in, meeting at the cut. Each fades
 * over `length` (px, or a string like '2em'), as wide as the font's '…' by
 * default, so a cut inside the text is faded two ellipses wide.
 */
export function fade(length: Length | null = null): Fade {
  return { length, masks: fadeMasks };
}

const num = (n: number) => String(Math.round(n * 1000) / 1000);
const alpha = (a: number) => `rgba(0,0,0,${num(Math.min(1, Math.max(0, a)))})`;

/** Stops along a fade, evenly spaced. */
const STEPS = 6;

/**
 * How opaque the text is at `t` of the way from the cut (0) to where the
 * fade starts (1). Text still reads as solid at three-quarters opacity, so
 * opacity falls faster than a straight ramp would, and the whole length looks faded.
 */
const opacity = (t: number) => t * t;

/** Distances from the cut where a piece covering `[near, far]` of the fade takes stops: its ends, and the steps between them. */
function distances(length: number, near: number, far: number): number[] {
  const out = [near];
  for (let k = 1; k < STEPS; k++) {
    const d = (length * k) / STEPS;
    if (d > near && d < far) out.push(d);
  }
  out.push(far);
  return out;
}

/** A stop at `d` px from the cut, at `at` along the piece. */
const stop = (length: number, d: number, at: string) => `${alpha(opacity(d / length))} ${at}`;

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
  const gradient = (stops: string[]) => `linear-gradient(${to}, ${stops.join(', ')})`;
  // Distances run from the cut, so a piece before it lists them backwards, from its far end.
  const toward = (near: number, far: number, at: (d: number) => string) =>
    distances(length, near, far)
      .reverse()
      .map((d) => stop(length, d, at(d)));
  const away = (near: number, far: number, at: (d: number) => string) => distances(length, near, far).map((d) => stop(length, d, at(d)));
  for (let j = 0; j < m; j++) {
    out.before.push(gradient(toward(0, Math.min(length, before[j]!), (d) => `max(0%, 100% - ${num(d)}px)`)));
    out.after.push(gradient(away(0, Math.min(length, after[j]!), (d) => `min(100%, ${num(d)}px)`)));
  }
  for (let r = 0; r <= m; r++) {
    // What of the fade the pieces in the joins either side don't cover.
    const head = r > 0 ? after[r - 1]! : length;
    const tail = r < m ? before[r]! : length;
    if (head >= length && tail >= length) {
      out.runs.push('');
      continue;
    }
    // A run faded at both ends gives each end at most half of it.
    const half = head < length && tail < length;
    const start = head < length ? away(head, length, (d) => `min(${half ? '50%' : '100%'}, ${num(d - head)}px)`) : [];
    const end = tail < length ? toward(tail, length, (d) => `max(${half ? '50%' : '0%'}, 100% - ${num(d - tail)}px)`) : [];
    out.runs.push(gradient([...start, ...end]));
  }
  return out;
}

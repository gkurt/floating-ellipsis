import { dateForms } from '#src/dates.ts';
import { fade } from '#src/fade.ts';
import { type Elide, type ElideOptions, type Keep, separators, words } from '#src/index.ts';
import type { InputOptions, TextareaOptions } from '#src/input.ts';
import { list, split } from '#src/list.ts';
import type { TransitionOptions } from '#src/transitions.ts';

/** The examples the home and advanced pages and the video share: their text, and the options that truncate it. */

/** Glyphs merge into the dots, and the spacing between the dots glides: for one change at a time. */
export const calm: TransitionOptions = { effect: 'merge' };
/** For text that changes every frame: gliding spacing would trail behind it. */
export const fast: TransitionOptions = { effect: 'merge', glide: false };
/** For an ellipsis that follows a slider: glyphs merging behind it read as smears, so they fade in place. */
export const fading: TransitionOptions = { effect: 'fade', glide: false };

/**
 * For text truncated a whole word, path segment or unit at a time, which can
 * leave a lot of room at once: only the dots that keep the gaps under
 * `maxGap`, rather than tens.
 */
export const fewDots = { repeat: 0.1 } as const satisfies ElideOptions;

/** Markup for code: `f(…)` functions, `k:` keys, `«…»` values, `//` comments. */
export function code(src: string) {
  return src
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/(\/\/.*)$/, '<span class="c">$1</span>')
    .replace(/«(.*?)»/g, '<span class="v">$1</span>')
    .replace(/\b([a-zA-Z]+)(?=\()/g, '<span class="f">$1</span>')
    .replace(/\b([a-zA-Z]+)(?=:)/g, '<span class="k">$1</span>');
}

export const fileIcon = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M3.5 1.5h6l3 3v10h-9z"/><path d="M9.5 1.5v3h3"/></svg>`;

export const hero = 'The quiet art of leaving things out, gracefully and symmetrically, right where you asked.';

export const river =
  'The river was higher than anyone remembered, brown and fast, carrying whole branches past the old mill. We waited on the bridge until the light went, counting herons, arguing about whether the water would reach the second step by morning. It did not. By noon the next day it had fallen a full meter, leaving a line of silt on every stone like a tide mark, and the herons had gone somewhere quieter.';

/** Several lines, then several ellipses, then marks of other shapes: each step whole. */
export const lineSteps: { options: ElideOptions; src: string }[] = [
  { options: { lines: 3 }, src: 'lines: «3»' },
  { options: { lines: 3, position: 0.6 }, src: 'lines: «3», position: «0.6»' },
  { options: { lines: 3, position: [0.3, 0.8] }, src: 'lines: «3», position: «[0.3, 0.8]»' },
  {
    options: { lines: 3, position: [0.3, 0.8], ellipsis: { shape: 'bullet' } },
    src: "position: «[0.3, 0.8]», ellipsis: { shape: «'bullet'» }",
  },
  {
    options: { lines: 3, position: [0.3, 0.8], ellipsis: { shape: 'ring', count: 5 } },
    src: "position: «[0.3, 0.8]», ellipsis: { shape: «'ring'», count: «5» }",
  },
  {
    options: { lines: 3, position: [0.3, 0.8], ellipsis: { shape: 'square', size: '0.14em', spacing: 4 } },
    src: "position: «[0.3, 0.8]», ellipsis: { shape: «'square'» }",
  },
];

export const post =
  'We moved the kept parts into their own pass this week, so a search hit in the middle of a cell now gets an ellipsis on each side.';

/**
 * Expand or collapse `t`, the space it takes following: opening, the text is
 * all there and the box grows over it; closing, it's truncated at once, its suffix
 * in place, and the room it leaves closes up below it.
 */
export function toggleSmoothly(t: Elide) {
  const el = t.element;
  // Collapsing, the button stays in reach: a click waits for the box to settle.
  if (el.getAnimations().length > 0) return;
  const from = el.getBoundingClientRect().height;
  const opening = !t.expanded;
  t[opening ? 'expand' : 'collapse']();
  // (Reading the state runs the pass the change put off.) The label changed
  // with it: fit that now too, or a pass during the animation would hold the
  // height the min-height below gives.
  void t.state;
  t.refresh();
  void t.state;
  const to = el.getBoundingClientRect().height;
  const motion = { duration: 480, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' };
  if (!opening) {
    // A truncated element's height is held (`!important`, over any animation), but a min-height overrules it.
    const held = parseFloat(getComputedStyle(el).height);
    el.animate({ minHeight: [`${held + from - to}px`, `${held}px`] }, motion);
    return;
  }
  el.style.overflow = 'clip';
  const growing = el.animate({ height: [`${from}px`, `${to}px`] }, motion);
  void growing.finished.then(() => (el.style.overflow = ''));
}

export const issues = [
  'Tooltip grows from the wrong line when <code>lines: 2</code> and the text starts with a space <span class="badge">#512</span>',
  'Support <code>text-transform: capitalize</code> when measuring glyphs in balanced gaps <span class="badge new">new</span>',
];

const sentence = 'The quick brown fox jumps over the lazy dog by the old river mill';

/**
 * Rows a scene sets beside each other: the `baseline` ones show the default
 * (or what goes wrong without the feature), and are drawn muted so the rows
 * that use the feature stand out.
 */
export interface Row {
  label: string;
  text: string;
  mono?: boolean;
  baseline?: boolean;
  options: ElideOptions;
}

export const snapRows: Row[] = [
  { label: 'any glyph', text: sentence, baseline: true, options: { position: 0.5 } },
  { label: 'words()', text: sentence, options: { position: 0.5, snap: words(), ...fewDots } },
  {
    label: "separators('/')",
    text: '/Users/ada/Projects/difference-engine/src/notes/bernoulli-numbers.md',
    mono: true,
    options: { position: 0.5, snap: separators('/', { fragment: false }), ...fewDots },
  },
];

export const tooltipPaths = [
  'README.md',
  '/Users/ada/Projects/difference-engine/notes/bernoulli.md',
  'package.json',
  'C:\\Users\\grace\\AppData\\Local\\Packages\\Microsoft.WindowsTerminal\\LocalState\\settings\\backups\\2026-10-14\\campbell-powershell.json',
];
export const tooltipOptions: ElideOptions = { position: [0.3, 0.7], snap: separators('/\\'), ...fewDots };

/** Search results: the query is kept with a few words around it. */
export const snippets = [
  'The river was higher than anyone remembered, brown and fast, carrying whole branches past the old mill, and by dusk the lamp by the gate was the only light left on the bank.',
  'Notes from the workshop: the brass gears arrived on Tuesday, the engine turned for the first time on Friday, and somebody hung a paper lamp over the bench to celebrate.',
  'We waited on the bridge until the light went, counting herons, arguing about whether the water would reach the second step by morning.',
];

/** A keep for every match of `query`, highlighted, with two words either side of it. */
export function snippetKeep(query: string): ElideOptions['keep'] {
  const q = query.trim();
  if (!q) return null;
  return { match: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), class: 'hit', context: 2 };
}

export const keepRows: { text: string; mono?: boolean; options: ElideOptions }[] = [
  {
    text: 'Quarterly revenue forecast, final final (2), reviewed by legal and finance.pdf',
    options: { keep: { match: /\.[^.]+$/, class: 'hit blue' } },
  },
  {
    text: 'The quick brown fox jumps over the lazy dog while the farmer watches from the porch',
    options: { keep: { match: /fox|porch/g, class: 'hit' }, position: 'middle' },
  },
  {
    text: '2026-10-14 09:41:07 worker-3 upstream request failed with ERR_CONN_RESET after 3 retries',
    mono: true,
    options: { keep: [/^\S+ \S+/, { match: /ERR_\w+/, class: 'hit' }], position: 'middle' },
  },
  // A search result: the match, and the words around it while there's room.
  { text: snippets[0]!, options: { keep: snippetKeep('lamp') } },
];

export const lantern = [
  'Ellipsis loses its colour after update() changes the font, and the lantern icon beside it flickers in Safari',
  'Thanks to everyone who sent traces, and to whoever found that a paper lantern emoji made the whole row wrap',
  'The lantern fixture still assumes the old metrics, so regenerate it before the release and pin the font',
];
/** An ellipsis right where the word is, so all of it is hidden. */
export const lanternPosition = (text: string) => (text.indexOf('lantern') + 3.5) / text.length;

export const siblings = [
  'src/components/forms/Button/index.tsx',
  'src/components/forms/Checkbox/index.tsx',
  'src/components/layout/Dialog/index.tsx',
  'src/components/layout/Sidebar/index.tsx',
];

/**
 * What sets `path` apart from the rest: each segment no other path has in
 * its place, highlighted, then the file name. Kept parts that can't all fit
 * give way last first.
 */
export function differing(path: string, paths: string[]): Keep[] {
  const others = paths.filter((p) => p !== path).map((p) => p.split('/'));
  const parts = path.split('/');
  const keep: Keep[] = [];
  let at = 0;
  parts.forEach((part, i) => {
    const [start, end] = [at, at + part.length];
    at = end + 1;
    if (i === parts.length - 1) keep.push({ start, end });
    else if (others.every((o) => o[i] !== part)) keep.unshift({ start, end, class: 'hit' });
  });
  return keep;
}

/** A folder and a PDF, drawn: each is one grapheme that's shown whole or not at all. */
const folderIcon =
  '<svg class="icon" aria-label="Folder" width="0.8em" height="0.8em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1.5 3.5h4.5l1.5 1.5h7v8.5h-13z"/></svg>';
const pdfIcon =
  '<svg class="icon" aria-label="PDF" width="1.6em" height="0.92em" viewBox="0 0 28 16"><rect width="28" height="16" rx="3" fill="currentColor"/><text x="14" y="11.5" text-anchor="middle" font-size="9" font-weight="700" font-family="system-ui, sans-serif" style="fill: var(--surface)">PDF</text></svg>';
const mention = (name: string) => `<span class="mention" data-elide-unit>@${name}</span>`;

export const unitRows: Row[] = [
  {
    label: '&lt;svg&gt;',
    text: `${folderIcon} Projects / engine / ${pdfIcon} Bernoulli notes (2).pdf`,
    // Just past the icon: the text beside it is hidden first, then the icon, whole.
    options: { position: 0.6, ...fewDots },
  },
  {
    label: 'data-elide-unit',
    text: `Waiting on ${mention('ada.lovelace')} and ${mention('charles.babbage')} before Thursday's release`,
    options: { position: 0.7, ...fewDots },
  },
  {
    label: 'emoji',
    text: 'Weekend: 🏔️ hike with the 👨‍👩‍👧‍👦, then 🍜 by 🧑🏽‍🍳 in Kyoto and ☕ with 👩🏻‍💻 in Istanbul 👍🏽',
    options: { position: 'middle', ...fewDots },
  },
  {
    label: 'scripts',
    text: 'Grüße · नमस्ते दुनिया · こんにちは世界 · 안녕하세요 · Γειά σου · สวัสดีชาวโลก',
    options: { position: 'middle' },
  },
];

const others = (n: number) => (n === 1 ? '1 other' : `${n} others`);

/** Lists: whole items from the start, and a label for the rest. */
export const listRows: Row[] = [
  {
    label: 'names',
    text: '',
    options: list(['Ada Lovelace', 'Grace Hopper', 'Linus Torvalds', 'Ken Thompson', 'Barbara Liskov', 'Edsger Dijkstra'], {
      format: new Intl.ListFormat('en'),
      label: others,
    }),
  },
  {
    label: 'mentions',
    text: ['ada.lovelace', 'grace', 'linus', 'ken', 'barbara', 'edsger']
      .map((n) => `<span class="mention" data-elide-unit>@${n}</span>`)
      .join(', '),
    options: list(split(', '), { label: (n) => `+${n}`, joiner: ' ' }),
  },
  {
    label: 'emails',
    text: 'ada.lovelace@analytical.org, grace@cobol.dev, linus@kernel.org and ken@bell-labs.com',
    options: list(split(/, | and /), { label: others }),
  },
];

export const sharedColumns: { label: string; baseline?: boolean; options: (path: string) => ElideOptions }[] = [
  { label: "position: 'middle'", baseline: true, options: () => ({ position: 'middle' }) },
  {
    label: 'keep: differing(…)',
    options: (path) => ({ position: 'middle', keep: differing(path, siblings), snap: separators('/'), ...fewDots }),
  },
];

export const quote =
  'We may say most aptly that the Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.';

/** Amounts, dates, versions, ids: truncating one partway would misreport it. */
export const NUMBERS = /[$€£]?\d[\d,.:/-]*\d%?|[$€£]?\d/g;

export const wholeRows: Row[] = [
  {
    label: 'any glyph',
    text: 'Invoice 2026-0412 · $12,345.67 due 14 Oct 2026 · ref 88412093',
    baseline: true,
    options: { position: 'middle' },
  },
  {
    label: 'whole: NUMBERS',
    text: 'Invoice 2026-0412 · $12,345.67 due 14 Oct 2026 · ref 88412093',
    options: { position: 'middle', whole: NUMBERS, ...fewDots },
  },
  {
    label: 'with words()',
    text: 'Deployed v2.14.3 to 12 regions in 4m 31s, 99.98% healthy, build 7781203',
    options: { position: 'middle', whole: NUMBERS, snap: words(), ...fewDots },
  },
];

export const tightRows: Row[] = [
  { label: 'tighten: 0', text: 'Quarterly revenue forecast', baseline: true, options: {} },
  { label: 'tighten: 0.05em', text: 'Quarterly revenue forecast', options: { tighten: '0.05em' } },
  { label: 'tighten: 0', text: 'Bernoulli numbers, note G', baseline: true, options: { position: 'middle' } },
  { label: 'tighten: 0.05em', text: 'Bernoulli numbers, note G', options: { position: 'middle', tighten: '0.05em' } },
  { label: 'tighten: 0.05em', text: 'Quarterly revenue forecast by region and channel', options: { tighten: '0.05em' } },
  {
    label: 'tightenCuts',
    text: 'Quarterly revenue forecast by region and channel',
    options: { tighten: '0.05em', tightenCuts: true },
  },
];

export const inputFields: { label: string; value: string; placeholder: string; options: InputOptions }[] = [
  {
    label: 'path',
    value: '/Users/ada/Projects/difference-engine/notes/2026/bernoulli-numbers.md',
    placeholder: '',
    options: { position: 'middle', keep: /[^/]+$/ },
  },
  {
    label: 'url',
    value: 'https://github.com/gkurt/floating-ellipsis/blob/main/docs/how-it-works.md#find-in-page',
    placeholder: '',
    options: { position: 'middle', snap: separators('/'), ...fewDots },
  },
  {
    label: 'placeholder',
    value: '',
    placeholder: 'Search every note, file and folder in the difference engine project',
    options: { position: 'middle' },
  },
];

/** A textarea's note, truncated on as many lines as its height holds. */
export const inputNote: { label: string; value: string; options: TextareaOptions } = {
  label: 'textarea',
  value: [
    'Bernoulli numbers, from the table of differences:',
    'B1 = -1/2, B2 = 1/6, B4 = -1/30, B6 = 1/42, B8 = -1/30.',
    'Check the carriage of tens on the third axis before the next run, and note every column the engine has to hold at once.',
    'Send the result to Charles by Friday.',
  ].join('\n'),
  options: { position: 'middle', snap: words(), ...fewDots },
};

const chinese = '我们在桥上一直等到天黑，数着白鹭，争论河水明天早上会不会涨到第二级台阶。结果并没有。';
const japanese = '橋の上で日が暮れるまで待ち、鷺を数えながら、水が朝までに二段目に届くかどうか言い合った。';

/** Words left out of a quotation, and Chinese and Japanese set on their cells. */
export const markRows: (Row & { lang?: string })[] = [
  { label: "'[…]'", text: quote, options: { position: 'middle', ellipsis: '[…]', snap: words() } },
  { label: "'(…)', 2 lines", text: quote, options: { position: 'middle', lines: 2, ellipsis: '(…)', snap: words() } },
  { label: "'…', 2 lines", text: chinese, lang: 'zh', baseline: true, options: { position: 'middle', lines: 2, ellipsis: '…' } },
  { label: "'auto', 2 lines", text: chinese, lang: 'zh', options: { position: 'middle', lines: 2, ellipsis: 'auto' } },
  { label: "'auto', 1 line", text: japanese, lang: 'ja', options: { ellipsis: 'auto' } },
];

const lighthouse = 'The keeper climbed the hundred steps each evening to light the lamp before the fog came in over the harbour.';

/** Text that fades into its cuts instead of ending in dots: at the end, in the middle, in two places, and on two lines. */
export const fadeRows: Row[] = [
  { label: "'…'", text: lighthouse, baseline: true, options: {} },
  { label: 'fade()', text: lighthouse, options: { fade: fade() } },
  { label: "fade(), 'middle'", text: lighthouse, options: { position: 'middle', fade: fade() } },
  { label: "fade('2em'), 'middle'", text: lighthouse, options: { position: 'middle', fade: fade('2em') } },
  { label: 'fade(), 2 cuts', text: lighthouse, options: { position: [0.3, 0.7], fade: fade() } },
  { label: 'fade(), 2 lines', text: lighthouse, options: { position: 'middle', lines: 2, fade: fade() } },
];

const due = dateForms(new Date(2026, 9, 14, 15, 30), { locale: 'en-US', time: true });

/** Parts that show shorter before anything is truncated: names and days, a date as its locale writes it, and markup's own. */
export const shortRows: Row[] = [
  {
    label: 'shorten',
    text: 'Design review with Christopher Robin on Wednesday, 14 October 2026',
    options: {
      shorten: [
        { match: 'Christopher Robin', to: ['C. Robin', 'C. R.'] },
        { match: 'Wednesday', to: ['Wed', 'W'] },
        { match: 'October', to: 'Oct' },
        { match: ' 2026', to: '' },
      ],
    },
  },
  { label: 'dateForms', text: `Due ${due.text}`, options: { shorten: due.shorten } },
  {
    label: 'data-elide-short',
    text: 'Release notes: <span data-elide-short="Ada">Ada Lovelace</span> and <span data-elide-short="Grace">Grace Hopper</span> reviewing, <b data-elide-short="Thu">Thursday</b>',
    options: { position: 'middle' },
  },
];

/** Seeded, so every visit shows the same rows. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wordsOf = (s: string) => s.split(' ');
const NAMES = wordsOf(
  'quarterly revenue forecast draft final review notes meeting design spec roadmap budget invoice contract summary report backup export migration onboarding interview retro launch pricing insights dashboard survey proposal brief checklist',
);
const EXTENSIONS = wordsOf('pdf docx xlsx png md ts json csv fig mov zip sql');
const FOLDERS = wordsOf(
  'src components docs assets archive 2026 q3 reports shared team design legacy old tmp exports marketing finance engineering platform web mobile vendor fixtures snapshots screenshots',
);
const VERBS = [
  'Fix',
  'Add',
  'Remove',
  'Refactor',
  'Rename',
  'Speed up',
  'Document',
  'Revert',
  'Simplify',
  'Handle',
  'Guard against',
  'Cache',
];
const OBJECTS = [
  'upload retry',
  'the date picker',
  'table virtualization',
  'font loading',
  'the export queue',
  'pagination',
  'dark mode tokens',
  'the search index',
  'session refresh',
  'image thumbnails',
  'the billing webhook',
  'keyboard shortcuts',
];
const TAILS = [
  'when the network drops mid-chunk',
  'for right-to-left locales',
  'behind a feature flag',
  'on slow devices',
  'after the schema migration',
  'so the tests stop flaking',
  'in the settings panel',
  'for very long file names',
  'without blocking the main thread',
  'and add regression tests',
  '(follow-up to the last release)',
  '',
];

/** A row of the table: four cells truncated, then the size. */
export type FileRow = [file: string, folder: string, message: string, hash: string, size: string];

export function fileRows(count: number): FileRow[] {
  const r = random(42);
  const pick = <T>(list: readonly T[]) => list[Math.floor(r() * list.length)]!;
  const many = <T>(list: readonly T[], min: number, max: number) =>
    Array.from({ length: min + Math.floor(r() * (max - min + 1)) }, () => pick(list));
  return Array.from({ length: count }, (): FileRow => {
    const bytes = Math.floor(2 ** (8 + r() * 22));
    return [
      `${many(NAMES, 2, 6).join('-')}.${pick(EXTENSIONS)}`,
      `/${many(FOLDERS, 3, 9).join('/')}/`,
      `${pick(VERBS)} ${pick(OBJECTS)} ${pick(TAILS)}`.trim(),
      Array.from({ length: 40 }, () => Math.floor(r() * 16).toString(16)).join(''),
      bytes < 1 << 20 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1 << 20)).toFixed(1)} MB`,
    ];
  });
}

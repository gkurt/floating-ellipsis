# AGENTS.md

This file provides guidance to AI agents when working with code in this repository.

## Commands

```bash
bun dev            # Demo at http://localhost:4181 (Vite, serves demo/)
bun run test       # Unit tests (pure logic, no DOM)
bun run test:browser # Layout tests in Chromium, Firefox and WebKit (Vitest browser mode + Playwright)
bun run test:next  # The Next.js example (examples/next): built, then Playwright on `next start` and `next dev`
bun run bench      # Benchmarks in Chromium: main-thread time and layouts per scenario (BENCH_PROFILE=1 for CPU profiles)
bun run tegami     # Write a changelog entry (.tegami/<slug>.md) interactively
bun run size       # Gzipped size of each entry, as an app bundles it, against its budget (after build)
bun run smoke      # The package packed as npm gets it, installed with npm and used as a consumer (Node, tsc, Vite, Chromium)
bun typecheck      # Type check (TypeScript 7, native tsc)
bun run build      # dist/ via tsdown (one entry per subpath export, with .d.ts)
bun run build:site # Demo as a static site in out/site (deployed to GitHub Pages)
bun run video      # Records demo/video.html into out/video/floating-ellipsis.mp4 (needs ffmpeg)
bun run video:advanced # Records demo/video-advanced.html into out/video/floating-ellipsis-advanced.mp4
bun run lint       # Lint
bun run format     # Format
bun run fix        # Lint + format + autofix
bun run checks     # Everything: check + typecheck + test
```

Prefer these scripts over ad-hoc commands. Do not prefix them with `bun run` when
a bare alias exists (`bun check`, `bun typecheck`) — those are whitelisted for
agent use. Before finishing, run `bun run fix` then `bun run checks` — the linter,
formatter and `tsc` own all mechanical style rules. Fix the code; don't disable rules.
After touching `elide`, `justify`, `fade`, `lines`, `marks`, `markup`, `highlight`, `geometry`, `glyphs`, `changes`, `suffix`, `list`, `shorten`, `dates`, `input`, `autosize`, `tooltip`, `transitions`, `text` or a binding, also
run `bun run test:browser` (first time: `bunx playwright install chromium firefox webkit`).
After touching `react`, `bind`, `element`, `fallback.css` or anything a server imports, also run `bun run test:next`.

## Project Structure

- `src/index.ts` — public entry; re-exports `elide`/`Elide`, cut helpers, metrics and types.
- `src/elide.ts` — the `Elide` class: reads the element, fits the text (and `suffix`) to `lines`, or sets it tighter first (`tighten`, `squeeze` in the pass; with `tightenCuts`, `snug` sets a cut tighter to show more), or shows parts in short forms first (`shorten`: `toLevel` and `shorten` in the pass), renders ellipses, schedules passes (shared ResizeObserver/IntersectionObserver, microtask batches), expands in place (`expand()`, find in page, focus), and exposes state and `onRender`. Hands its internals to the add-ons below through `inside.ts`, and runs the hook `onChange` installs (`Tracker`) in each pass.
- `src/options.ts` — the public option, state and change types, and the option defaults.
- `src/lockstep.ts` — runs many passes so they share layouts: each pass is a generator that yields when it switches between reading and writing (`Phase`).
- `src/justify.ts` — fills the lines holding ellipses to the edge (a pass step), first with more marks with `repeat`.
- `src/fade.ts` — `floating-ellipsis/fade`: `fade(length)`, the `fade` option's value: the masks that fade the pieces beside each cut and the runs beyond them (`fadeMasks`, pure), sized from glyph widths.
- `src/predict.ts` — judges single-line cuts from glyph widths, kerning pairs and one measurement, so they needn't be rendered; `Margin` narrows how close to the edge a judgement may be as checks show how far off it is for each font.
- `src/lines.ts` — reading the line boxes of laid-out inline text, in CSS pixels under any scale an ancestor's transform puts on the element (`scaleOf`: every box a pass reads is divided by it).
- `src/inside.ts` — how the add-ons reach an instance's internals (`Inside`) without importing the class, so each costs only what it adds. Not public.
- `src/markup.ts` — inline markup: reading text with the elements around it (`readMarkup`), units (images, icons, `data-elide-unit`) as one grapheme each (`graphemesWith`) and their whole copies (`unitCopy`), shallow copies of the other elements (`nest`), and the screen-reader copy as generated content (`speak`), so find in page doesn't find the text twice.
- `src/highlight.ts` — filling a piece of the line (a run, a grapheme beside an ellipsis, or what an ellipsis hides) with its highlight classes and element copies, and finding graphemes in it.
- `src/document.ts` — document-wide hooks: copying across an ellipsis, painting a selection over ellipses and generated text (`selectionchange`), expanding what find in page found (`beforematch`), re-truncating when fonts load or the device pixel ratio changes, the instance registry.
- `src/cut.ts` — pure range math: where ellipses go (`position`: a share of the text, or a `Place` along the line, whose islands `placedLayout` sizes by width), what stays (`keep`, and the `context` around it: `contextOf`), where cuts may start and end (`Edges`: `segmentEdges` for `separators()`/`words()` snapping, `wholeEdges` for `whole`; one search, `shortestRun`, finds the nearest run that keeps to them), everything else that decides a cut (`Cutting`, for `hiddenRanges`), the `searchMax`/`searchSteps` fit search, `steeredSteps` (aimed by the room each rendered probe left) and its starting point: `estimateKept` on one line, `estimateWrapped` on more (the widths wrapped as a browser wraps them: `wrapsInto`).
- `src/metrics.ts` — glyph measurement (canvas) and the balanced-gap math (`inkGap`, `planGap`). Kerning is ignored on purpose.
- `src/marks.ts` — what an ellipsis is made of: characters of a string (dots in brackets, `[…]`, as one mark set like a word), or drawn dots/bullets/rings/squares sized from the font, set midline (`align`) or on the cells of Chinese and Japanese text (`cells`: generated ideographs take the room, marks are positioned over them); `ellipsis: 'auto'` (`markStyleFor`, with `isCJK` from `graphemes.ts`).
- `src/graphemes.ts` — grapheme splitting; every index in state is a grapheme index.
- `src/geometry.ts` — `floating-ellipsis/geometry`: boxes of ellipses, marks, graphemes and lines, and the grapheme at a DOM position (`ellipsisRect(t, i)`, `graphemeAt(t, …)`, …).
- `src/glyphs.ts` — `floating-ellipsis/glyphs`: glyph mode, the `glyphs` option's value (one element per grapheme), with `glyph(t, i)` and `glyphInk(t, i)`.
- `src/changes.ts` — `floating-ellipsis/changes`: `onChange(t, fn)` and `ElideChange`: records where glyphs and marks were painted in each pass's last read, and diffs what showed and hid.
- `src/suffix.ts` — `floating-ellipsis/suffix`: `suffix(content, { show })`, the `suffix` option's value: content after the line, never cut.
- `src/input.ts` — `floating-ellipsis/input`: `elideInput(input, options)`: an inert copy over an input or a textarea shows its value (or placeholder) truncated while it isn't being edited (a textarea's on as many lines as fit, wrapped as it wraps them); a press scrolls the input so the caret lands on the glyph pressed (a textarea, so the line pressed stays under the pointer).
- `src/shorten.ts` — short forms, pure: the parts `shorten` finds (`formsOf`), the order they shorten in (`stepsOf`), what shows short at each level (`shortAt`), and running widths with forms in (`totals`). Not an entry: the core and `text` use it.
- `src/dates.ts` — `floating-ellipsis/dates`: `dateForms(date, options)`, a date from long to short as the locale writes it, as `{ text, shorten }`.
- `src/list.ts` — `floating-ellipsis/list`: `list(items, options)` (options to spread: an item `snap` and a label `suffix`, which `SuffixSlot.show` hands each cut) and `split(separator)`.
- `src/autosize.ts` — `floating-ellipsis/autosize`: `autoSize()`, the `autoSize` option's value: an invisible copy of the full text (filled by the instance as the line is, plus an always-shown suffix) that sizes an element whose width comes from its content.
- `src/transitions.ts` — optional add-on (`floating-ellipsis/transitions`): animates glyphs entering/leaving (merge, fade, blur) from `ElideChange` diffs.
- `src/tooltip.ts` — optional add-on (`floating-ellipsis/tooltip`): a headless tooltip on the public instance API and `geometry`. Shows the full text grown from the line, or what one ellipsis hides; owns delays, placement, the grow animation and selecting text in the tip, and leaves the looks to CSS (`data-fp-tip*` hooks).
- `demo/` — the Vite demo: the home page (`index.html`, `home.ts`, `home.css`: the video's scenes, live), the advanced page (`advanced.html`, `advanced.ts`, on `home.css` too: `autoSize`, units, lists, snippets, wholes, tightening, text fields, quotations, Chinese and Japanese, short forms, and fades), what the two share (`scenes.ts`: boxes that sweep their width as they come into view), the playground (`playground.html`, `playground.ts`: one line, its options on [dialkit](https://github.com/joshpuckett/dialkit) panels, with ink guides and a state readout), a crowded table (`table.html`, `table.ts`) for performance, search highlights and ellipses at a place along the cell, both with tooltips, the `justify` modes with and without `repeat` (`justify.html`, `justify.ts`), two scripted videos (`video.html`, `video.ts`: the features; `video-advanced.html`, `video-advanced.ts`: the table and the advanced features; both made with `film.ts`, styled by `video.css`, and recorded by `scripts/video.ts`), the examples the pages and the videos share (`examples.ts`: their text and options, and the table's rows), and shared UI helpers (`ui.ts`).
- `src/fallback.css` — `floating-ellipsis/fallback.css`: plain CSS truncation for `[data-elide-fallback]` until an instance marks the element `data-elide`. Copied to `dist/` by tsdown.
- `scripts/size.ts` — per-entry size budgets, checked in CI. Raise a budget only in the change that needs it.
- `scripts/smoke.ts` — the smoke test the release waits for (`.github/workflows/smoke.yml`, also on pull requests): builds and packs as Tegami publishes, installs the tarball with npm into a copy of `test/smoke/` outside the repo, then imports every entry in Node without a DOM (`server.mjs`), type-checks `consumer.ts` and every entry with `tsc` as Node and bundlers resolve them, bundles `index.html`/`page.ts` with Vite and checks in Chromium that the core, `<elide-text>` and `<Elided>` cut their lines. `test/smoke/` is a consumer app, not part of the repo's typecheck.
- `scripts/tegami.mts` — Tegami release config; `.tegami/` holds pending changelog entries; `.github/workflows/release.yml` (+ the `tegami-pr*.yml` preview pair) versions and publishes.
- `src/text.ts` — optional add-on (`floating-ellipsis/text`): `elideText`, the same cuts as a string with no DOM (one line, canvas or custom `measure`).
- `src/bind.ts` — `Binding`, shared by the framework bindings: keeps an instance in step with options handed over whole each time (compared by value, `onChange` as one subscription through `changes`).
- `src/element.ts`, `src/react.ts`, `src/vue.ts`, `src/svelte.ts` — framework bindings (`floating-ellipsis/element|react|vue|svelte`): `<elide-text>` (`define()`), `useElide`/`Elided` (text as the `text` option or as `Elided`'s children, read as markup), `vElide`, the `elide` action. React is an optional peer; Vue and Svelte bindings import nothing from them.
- `examples/next/` — a Next.js app (App Router): a file browser in a resizable window, built from shadcn/ui components (Radix and Base UI) using the React binding, with `floating-ellipsis/tooltip` grown over rows and peeking from the breadcrumb (attached through `instanceRef`, `components/tips.ts`), one page static and one rendered per request, and its Playwright tests (`tests/`). It resolves `floating-ellipsis` to `dist/` through tsconfig `paths`; shadcn's own components are in `components/ui/`.
- `test/` — `bun test` suites for `cut`, `metrics`, `marks` (brackets, `isCJK`, `'auto'`), `lockstep`, `list` (`split` and the item snap), `fade` (`fadeMasks`), `shorten` (steps, `dateForms`, and `elideText` shortened) and `text` (`elideText` with a fake `measure`), and `ssr` (every entry imported, and the React binding rendered, without a DOM).
- `test/browser/` — Vitest browser-mode suites (`*.browser.ts`) for `elide`, highlights, `tooltip`, `transitions`, `autoSize` (elements sized by their content), `list`, places along the line, fades (`fade.browser.ts`), `tighten`, wholes and context (`wholes.browser.ts`), marks in brackets and on cells (`marks.browser.ts`), short forms (`shorten.browser.ts`), selections (`selection.browser.ts`), `elideInput` on inputs and textareas (real presses), the bindings (with `elideText` against real fonts), Unicode (scripts and emoji under many option combinations) and scaled ancestors (`scale.browser.ts`: cuts and geometry the same at any scale), run in Chromium, Firefox and WebKit through Playwright (`vitest.config.ts`). `helpers.ts` holds fixtures that clean up after each test and layout readings (content box, ink gaps, rendered text) and assertions (`expectFits`, `expectConsistent`, `expectFlush`, `sweep`). `vitest.config.ts` adds commands: `mouse` (real pointer at frame coordinates), `pointer` (files that press, drag or focus take turns with it: `'take'` in `beforeEach`, `'give'` in `afterEach`), `reducedMotion`, and in Chromium `layouts`, `metrics` and `profile` (DevTools protocol). `elide.bench.ts` holds the benchmarks (`bun run bench`, `--mode bench`), each scenario's median main-thread time and layouts.

## Architecture

- **Scope.** A feature belongs in the core only if it needs the cut: what's hidden, where an ellipsis lands, or a place in the layout pass. If another library could do it, enable that library instead (inline markup, `keep` classes, options that take functions, `onChange`, `geometry`) rather than building it in. Syntax highlighting, for example, is the highlighter's job; ours is that its markup survives the cut.
- Pure logic (`cut`, the math in `metrics`) is DOM-free and unit-tested with `bun test`. Layout is tested in real engines (`test/browser/`) by invariants that hold whatever fonts an engine maps to: lines fit the content box, ellipsis lines end flush, gaps balance, a wider box never shows less (with a place along the line, its start never does), and the tooltip's glyphs land on the line's. The demo is for looking.
- `test/browser/perf.browser.ts` counts layouts (Chromium, through the DevTools protocol) for creating and resizing a crowded grid and for scrolling a virtual list. A change that makes passes stop sharing layouts fails it.
- The package ships `src/` beside `dist/` (sourcemaps resolve, and readers can inspect the source); keep `src/` free of anything that shouldn't be published.
- A test failing in one engine because of a bug found there is marked `knownBug(engine)` from `helpers.ts` (an expected failure, so CI turns red once it's fixed), with the bug described in a comment by the test. Don't loosen an invariant to make an engine pass.
- A layout pass searches for the most visible graphemes that still fit in `lines`, then plans the ink gap on each side of every ellipsis and spreads leftover slack so ellipsis lines end flush with the box.
- Boxes read from layout are on screen, scaled by any transform above the element; glyph widths, computed styles and ResizeObserver sizes are in CSS pixels. In a pass, read boxes through `lineBoxes`/`unscaled` with `run.scale` before mixing them with the rest. `geometry` returns boxes on screen, so it scales CSS lengths by `scaleNow` instead.
- Passes are generators run in lockstep (`lockstep.ts`): all instances read layout, then all write, so N instances share each layout instead of forcing their own. Never read layout in a write phase or write in a read phase; `yield* phase.read()` / `phase.write()` before each. Passes are queued and flushed in a microtask; public getters call `sync()` to flush first.
- Measure performance with `bun run bench` (compare against the previous commit, alternating runs: timings vary from run to run) and on the demo's table page (`/table.html`), always with many instances; a single instance hides layout costs that grow with the page. `BENCH_PROFILE=1` prints the functions that took the most time and saves CPU profiles in `.vitest/profiles`.
- Code only some pages use goes in its own entry, unreachable from `Elide`: the `glyphs`, `suffix`, `autoSize` and `fade` options take objects that bring their code (as `snap` does), and add-ons take the instance and reach inside through `inside.ts`. `bun run size` checks that the core stays without them.
- With `onChange` listening, each update emits an `ElideChange` (graphemes shown/hidden, previous boxes).
- Add-ons (`tooltip`, `transitions`) are separate entries built only on the public API (`transitions` on `ElideChange`s and `geometry`, `tooltip` on the instance and `geometry`), so they can be swapped for other implementations. They're closely tied to how this library cuts, and they keep its hooks honest: an add-on that needs something the public API doesn't give means a hook is missing. Add the hook rather than reaching inside.
- Imports from parent directories go through the `#src/` subpath alias (`package.json` `imports`), with `.ts` extensions.

## Coding Conventions

- Prefer colocation.
- Avoid verbose code comments; write self-explanatory code. Comments are acceptable for:
  - Explaining complex logic, workarounds, or decisions
  - Documenting public APIs (functions, classes, modules)
  - TODO/FIXME notes
  - When the user specifically asks for comments
- Prefer early returns and guard clauses over nested conditionals.
- Check for existing utilities/hooks/components before creating new ones. Avoid duplication.
- Remove dead and commented-out code; don't preserve old APIs unless asked.
- When moving or relocating code (functions, components, utilities), don't leave a re-export behind for backwards compatibility. Update every importer to point at the new location and delete the old definition, so there is a single source of truth.

## Releases

Every change that ships in the package needs a changelog entry, `.tegami/<slug>.md`
(see the `changelog` skill in `.claude/skills/`). Tooling, tests and demo-only
changes don't. Never edit `version` or `CHANGELOG.md` by hand: the release PR does.

## Documentation

When changing user-facing APIs, update all relevant docs in the same change:
README.md, docs/how-it-works.md, CONTRIBUTING.md, AGENTS.md. Documentation must not go stale.

Keep README.md short: what each feature does and how to use it, with options in
one-line table rows. Algorithms, edge cases, known gaps and the reasons behind
behaviour go in `docs/how-it-works.md`; development and releasing in
`CONTRIBUTING.md`.

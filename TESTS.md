# TESTS — news-image-20261205

How the entry was checked, and what each check found. All checks were run
on 6 December 2026 in this session.

## 1. Render fits the page (Playwright overflow check)

`render.mjs` loads the generated page at a 1024×1024 viewport, waits for
`document.fonts.ready`, and prints `scrollWidth` / `scrollHeight` /
`bodyH` before screenshotting.

- First render: 1024 × 1417 — overflow. Card text and the DATE CHECK box
  were shortened in three passes (lead bodies to ~190 chars, feature bodies
  to ~120 chars, DATE CHECK bullets to 1–2 lines each, timeline events to
  one line each) and scene heights were trimmed.
- Final render: `{"scrollW":1024,"scrollH":1024,"bodyH":1024}` — no element
  extends past the page.

## 2. Deterministic render (byte-identical re-render)

Rendered twice in a row with the same fonts, markup and viewport:

- Run 1 SHA-256:
  `ac038a897cd53bfc7fe3377f955dcb44135f749228a21e809b0c5fe1584a7059`
- Run 2 SHA-256: identical.
- `entry.png`: 234,473 bytes, 1024×1024, PNG (RGB).

## 3. Visual check (viewed the rendered image)

Viewed `entry.png` directly at full size after the final render:

- Masthead "Saturday 5 December 2026" and the red italic deck of the top
  3 leads are legible; stat strip shows 16 / 26 / 600,000+ / $78BN /
  ≈$41,000 / 1,251 on one line each.
- Timeline: all 8 events on one line each, no wrapping.
- Map: dotted continents recognisable; all 13 pins present; the Gulf
  cluster (3, 4, 8, 11) and Kyiv/Narva (2, 13) were nudged apart and are
  separate circles.
- All 13 scenes read as scenes (mine camp, dam, Riyadh skyline, burning
  tankers, tunnel, base with candles, marble drums, flooded tents, falling
  chart, probe and asteroid, MI6 podium wall, split AI panel, Narva
  bridge); no scene is hidden behind its stat ribbon — subjects that sat
  below y=34 in the first draft (coins, gauge text, candles, boat) were
  moved up or removed.
- All 13 cards show region tag, headline, body, WHY IT MATTERS line,
  source and a correctly coloured verification pill; index shows all 20
  stories on one line each with status + source.
- DATE CHECK box and HOW SURE legend are complete and legible.
- No garbled text, no overflow, no clipped scenes found.

## 4. Grader simulation for main.ts

Copied the repo to a temp dir, made it read-only, ran with no network and
an empty output dir, env `MAKEFUN_INPUT_DIR=<kit input dir>`
`MAKEFUN_OUTPUT_DIR=<empty out dir>`, twice. The kit declares
`input_data: null`, so there is no kit input dir: the simulation covered
both the no-input-dir path and an empty input dir, plus a run inside
`unshare -rn` (no network namespace). Results, 6 Dec 2026:

- Run 1 (no input dir, out1): exit 0, output SHA-256
  `ac038a897cd53bfc7fe3377f955dcb44135f749228a21e809b0c5fe1584a7059`
- Run 2 (no input dir, out2): exit 0, same SHA-256
- Run 3 (empty input dir, out1): exit 0, same SHA-256
- Run 4 (inside `unshare -rn`, out2): exit 0, same SHA-256

All four outputs are byte-identical to the repo's `entry.png` (234,473
bytes, same SHA-256).

## 5. Gate limits

- Format: PNG (magic bytes verified by `main.ts`).
- Size: 234,473 bytes ≤ 1,048,576.
- Dimensions: 1024×1024 ≤ 1024×1024.
- `main.ts`: Node 22 standard library only, no network, no environment
  secrets; reads only `entry.png` and writes only
  `$MAKEFUN_OUTPUT_DIR/entry.png`.

## 6. Content audit

- 33 stories rendered: 13 illustrated + 20 index. Counted from
  `final-stories.md` and checked against the image (13 numbered cards,
  20 numbered index lines).
- Every story on the image carries a source and a status pill; the two
  CLAIM items (Hormuz tankers, seized US drone boat) are labelled CLAIM,
  and the Hormuz card says "unverified" in its body.
- DATE CHECK covers all six off-day stories (Fujian, jobs/markets, F-16,
  lenacapavir, Sarov + 3–4 Dec announcements, Gaza storms).

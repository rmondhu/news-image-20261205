# REPORT — news-image-20261205

## What it is

A one-image summary of Saturday 5 December 2026 world news, built 6 December
2026 for make.fun's "Sum up 5 December's world news in one image" bounty
($100, free entry, closes 07:00 WIB Monday 7 December 2026). `entry.png` is
1024×1024, 234,473 bytes, rendered deterministically (two renders, identical
SHA-256 `ac038a897cd53bfc7fe3377f955dcb44135f749228a21e809b0c5fe1584a7059`).

## Story choices

33 stories, all verified live on 6 December 2026 against same-day reporting
(AP, Reuters, BLS, CCTV/Xinhua, US Army, UKMTO, CNSA, WHO, WMO and others —
see `news.md` for the source of every story). The three leads are the day's
heaviest news:

1. **Reko Diq siege ends** — 8 hostages executed, 16 dead in all; Barrick
   halts work at its flagship copper-gold mine in Balochistan.
2. **Russia's overnight barrage** — 12 killed across Ukraine, Kaniv dam and
   its road crossing hit; Zelenskyy renews his Patriot appeal.
3. **Saudi–Houthi war reignites** — a missile intercepted over Riyadh, then
   a "decisive military response" and strikes on Sanaa.

The other 10 illustrated cards cover Iran's unverified tanker claim (graded
CLAIM, honestly), the Fujian tunnel fire (26 dead), the Fort Hood firing
squad, Gambia voting by marble, Gaza's flooded camps and meningitis,
Bitcoin's rout below $41,000, Tianwen-2 sampling an asteroid, the MI6
chief's 600,000+ Russian dead, AI's split week ($78bn Cognition vs
stumbling Nvidia), and France halving Russian visas. The 20-story index
adds the rest of the day, from US jobs (−6,000) to dachshunds parading in
Zagreb.

Story count is 33, not 45: the 3 December winner proved count is not the
deciding factor (29 stories won that day), and 33 strong, well-audited
stories fit this page without squeezing any card unreadable.

## Date honesty

Six stories have roots outside 5 December and the image says so in the
red-framed DATE CHECK box: the Fujian fire broke out Friday night (only the
toll is Saturday's), US jobs and the market sell-off are 4 December data,
the F-16 went down Friday (only the claim and rescue are Saturday's),
lenacapavir reached Zambia on 25 November, the Sarov blast was Thursday
night, and Gaza's storms began 2 December. Two candidate stories were
dropped outright in verification: lenacapavir as a 5 Dec story and an
unconfirmed "62 dead" Papua toll. The Gambia poll figures are a November
survey, never printed as results.

## Design

White high-contrast broadsheet, following the winning pattern of the
28 November (amber-falcon-91-4626), 29 November (mals620) and 3 December
(ade-alam) editions: giant black serif date masthead with a red italic deck
of the top 3 stories, a full-width black stat strip (6 biggest numbers), a
THE DAY IN UTC timeline, a dotted world map with 13 numbered pins, 13
code-drawn flat vector scenes (top 3 lead + 10 feature cards, no photos, no
AI images, no icons alone), verification tags on every card, a red-framed
DATE CHECK box and a HOW SURE legend. Three fonts with distinct jobs, all
Google Fonts under the SIL OFL and stored locally: Playfair Display
(masthead, headlines), Archivo (body), IBM Plex Mono (tags, numbers,
timeline).

Scene slots use a 200×48 viewBox; subjects sit in the top ~34 units because
a black stat ribbon covers the bottom 14 units of every scene. The map is
drawn from rough continent polygons sampled as dots, with pins nudged
slightly apart where stories cluster (Riyadh / Hormuz / Gaza / Doha, and
Kyiv / Narva) so each number stays readable.

## Build

Everything in this repository was written fresh in-session on 6 December
2026. No file was copied from any earlier entry. `render.mjs` generates the
page from the story data and screenshots it with Playwright + Chromium;
`main.ts` (Node standard library only) copies `entry.png` into
`MAKEFUN_OUTPUT_DIR`, preferring an `/input` copy when one is handed in.
Build-time scratch (render wrapper, measurement scripts, fonts.css) lives
outside the repository in the work directory.

## Verification

- Playwright overflow check: no element extends past 1024×1024
  (scrollWidth/scrollHeight exactly 1024).
- Two renders produce byte-identical PNGs (same SHA-256).
- `main.ts` grader simulation: run twice from a read-only repo copy with no
  network and an empty output dir, exit 0 both times, outputs byte-identical
  to `entry.png` (see TESTS.md).
- The rendered image was viewed directly: masthead, stats, timeline, map,
  all 13 scenes and the 20-line index are legible; no garbled text, no
  overflow, no clipped scenes.

## Known flaws

- The four Gulf pins (Riyadh, Hormuz, Gaza, Doha) sit close together on the
  small map; they are separate circles but a reader must look closely to
  tell 3, 4, 8 and 11 apart.
- Two feature-card source lines wrap to two lines (cards 6 and 12); the
  cards absorb it without overflow.
- At ~300 px wide the body text is too small to read, as with every dense
  broadsheet in this contest; the masthead, stats, headlines and pills
  still read.

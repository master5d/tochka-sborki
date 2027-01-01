# The author's site: lines, stations, English first

Status: waits for the owner's `go`. Source: owner, 2026-12-31: «сделать крослинки между viberuler.dev and mamaev.coach. на mamaev.coach английский сделать default lang. сделать сайт более авторским, более живым пространством всех интересов и векторов развития Александра Мамаева, убрать ачивки лабы в viberuler.dev».

## Goal

mamaev.coach is about a person. viberuler.dev is about the lab. Each one links to the other. English opens first.
This replaces the goal «сайт = self-directed neolab» (owner, 2026-11-30); the PRD changes in the same commit as the code.

## Home: six lines

Mock: `design/mocks/2026-12-31-lines/home.png`, generator next to it.

- Six interests are six coloured lines: Road, Practice, School, Voice, Agents, Shelves.
- Every essay, event, project and collection is a station. A station on two or more lines is an interchange.
- Newest on top. Essays come from the blog manifest and events from `events.ts`, so a new post adds a station with no edit. Projects and collections live in one data file with a date and lines.
- Pressing a line name keeps that line and dims the rest. Without JavaScript the full map still reads as a list.
- One DOM for desktop and phone. Both themes. Reduced motion respected.
- The two opening paragraphs are the owner's published founder text. The six line descriptions are drafts from already public facts; they are registered in Logos Foundry before release.
- Only public facts. No employer name, no private repository, nothing about health.

## Language

| | Approach | Trade-off |
|---|---|---|
| A (recommended) | English at `/`, Russian at `/ru/`, 301 from `/en/*` | Default everywhere, search included. Old Russian links open English with a one-click offer of Russian |
| B | Addresses stay, `/` sends visitors to `/en/` | Smaller change. Search and shared links still treat Russian as the main version |

With A: two posts exist only in Russian, so their old addresses answer 301 to `/ru/blog/<slug>/`. RSS at the old address keeps the Russian feed for current subscribers; English gets its own feed. Canonical, hreflang, sitemap, llms.txt, cover function, language banner and mentor redirects follow.

## What moves to viberuler.dev

Mock: `design/mocks/2026-12-31-lines/viberuler-lab.png`.

- New section "The lab behind it": since December 2022, 37 hypotheses judged and 8 survived, eight machines, one door to models, honest signal.
- Links: section and footer there → mamaev.coach; header, footer and the viberuler station here → viberuler.dev. `rel="me"` and JSON-LD `sameAs` on both.
- Leaves mamaev.coach: field record, lab principles, project index. `/projects/` and `/intent/` answer 301 to the lab section. `/about/` becomes about the author.
- Stays: Vibe-Street wiki at its address, blog, events, booking, Colab (as "Work with me").

## Plan

1. Lab section and links on viberuler.dev. Check: Worker tests, both browsers, live page.
2. Language swap. Check: a test walks every old address and expects 200 or one 301 to a live page; RSS item ids unchanged.
3. Line map as cover `lines-2027`, data file, tests (unknown line fails, closed project fails, every station has an address).
4. Author `/about/`, navigation, redirects, PRD, DESIGN, AGENTS, README.
5. Fresh-context review, then branch preview for the owner.
6. Release on the owner's word after the preview (covers rule, 2026-09-11). Steps 2 to 4 ship together. The lab home stays as the floor for rollback.

## Not in scope

New essays, new analytics, a rename of the repository, changes to the course site.

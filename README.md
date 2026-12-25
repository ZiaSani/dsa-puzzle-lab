# DSA Puzzle Lab

**Real Algorithms. Interactive Solutions.**

A fully client-side React + TypeScript application for exploring, running and understanding **71 classic algorithm puzzles**:

- **Puzzles #1–#30** — the original *DSA Assignment No. 3* (30 puzzles) with its preserved Java program.
- **Puzzles #50–#90** — 41 puzzles from *Algorithmic Puzzles* by Anany Levitin & Maria Levitin (Oxford University Press, 2011), keeping the book's puzzle numbers.

Every puzzle runs a real algorithm in the browser. The visualizations are driven by the execution trace the algorithm itself produces — no hardcoded answers, no scripted animations, no placeholder screens.

- **Live app (GitHub Pages):** <https://ziasani.github.io/dsa-puzzle-lab/>
- **Source code:** <https://github.com/ZiaSani/dsa-puzzle-lab>

---

## Quick start

Requirements: Node.js 18+ (verified with Node 26) and npm. A Java 17 JDK is optional, only needed to compile and run the bundled reference sources by hand.

```bash
npm install        # install dependencies
npm run dev        # start the Vite dev server (http://localhost:5173)
npm run build      # type-check (tsc --noEmit) and build the production bundle into dist/
npm run preview    # serve the production build locally (http://localhost:4173)
npm test           # run the Vitest suite: 343 tests (118 engine + 225 book)
npm run deploy     # build and publish dist/ to the gh-pages branch (GitHub Pages)
```

The app is 100% client-side: no backend, no API keys, no environment variables. Progress (solved puzzles, recent activity) is saved in the browser's `localStorage`.

### Deployment (GitHub Pages)

The live site is served by **GitHub Pages** from the **`gh-pages` branch** (branch root) at <https://ziasani.github.io/dsa-puzzle-lab/>. Publishing a new version is one command:

```bash
npm run deploy
```

`scripts/deploy-pages.mjs` then:

1. runs the production build (`npm run build`);
2. copies `dist/` plus a `.nojekyll` marker into a clean, orphan `gh-pages` commit;
3. force-pushes that branch to `origin` (`https://github.com/ZiaSani/dsa-puzzle-lab.git`, overridable with `DEPLOY_REMOTE`).

No GitHub Actions, secrets, API keys or extra packages are required — only push access to the repository (git's normal credential helper or SSH key). `vite.config.ts` sets `base: './'`, so the same build works at a domain root and under the project-site subpath `/dsa-puzzle-lab/`. In the repository settings, **Pages → Build and deployment → Source** is **Deploy from a branch → `gh-pages` → `/ (root)`**. The `main` branch holds the source; `gh-pages` holds only the built site.

---

## What you can do in the app

### Dashboard (landing page)
- Hero with the library stats: 71 challenges, 7 categories, 30 original Java solutions + 41 book references.
- Continue / recently explored puzzles, overall solve progress and per-category breakdown.

### Puzzle Explorer
- Searchable catalog of all 71 puzzles (title, tagline, objective, statement, category).
- Category chips: All, Graph algorithms (6), Dynamic Programming (3), Backtracking (4), Greedy & optimization (14), Mathematical & logical (25), Matrix & geometry (11), Searching & sorting (8).
- Shows difficulty, category, puzzle number and solved state for every card.

### Workspace (one page per puzzle, `#/puzzle/<slug>`)
- **Solve tab**
  - *Problem Overview* — statement, objective, source note (assignment method or book reference method), fixed-input notice where applicable.
  - *Input panel* — valid defaults, validation with helpful user-facing error messages, example presets, Reset. Editors match each puzzle's draft (number fields, text fields, select menus, toggle buttons).
  - *Algorithm visualization* — trace-driven, 71 bespoke/shared visualizers registered per puzzle (boards, graphs, DP tables, stacks, strips, matrices, line simulations...).
  - *Execution controls* — Solve, Pause/Resume, Previous, Next, Skip to end, Reset, playback speed, frame scrubber; keyboard shortcuts (Space = play/pause, ←/→ = step).
  - *Results panel* — headline answer, key metrics, real verification checks (`ok` computed as booleans), final state, time/space complexity, a "why this is correct" explanation, and the Java console output with a Copy button. The panel only unlocks after the run finishes.
- **Learn tab** — concept, worked intuition, why the method is correct, complexity and pitfalls, written per puzzle.
- **Java source tab** — the full reference source in a scrollable monospace panel with a Copy button:
  - puzzles #1–#30 show the **verbatim Java code from the assignment document**;
  - puzzles #50–#90 show the **authored reference implementation** (`AlgorithmicPuzzlesBook.java`), clearly labelled as such.

### Design & responsiveness
- Dark charcoal / near-black surfaces, soft gray text, restrained lime/emerald accents, rounded cards with subtle borders, no dashboard clutter or heavy glow.
- Desktop three-column workspace and a mobile-friendly stacked layout (verified at 390 px width with no horizontal overflow).

---

## Puzzle catalog

Numbers 31–49 are intentionally absent: they belong to the book's other puzzles and are not part of this assignment/project. The **Java entry point / method** column is the method name in `reference/Assignment3Puzzles.java` (#1–#30) or `reference/AlgorithmicPuzzlesBook.java` (#50–#90).

### Assignment puzzles #1–#30

| # | Title | Category | Difficulty | Java entry point |
|---|-------|----------|------------|------------------|
| 1 | A Wolf, a Goat, and a Cabbage | Graph algorithms | Warm-up | `solveWolfGoatCabbage()`, `isSafeRiverState()`, `formatRiverState()` |
| 2 | Glove Selection | Mathematical & logical | Warm-up | `solveGloveSelection()` |
| 3 | Rectangle Dissection | Matrix & geometry | Warm-up | `solveRectangleDissection()` |
| 4 | Ferrying Soldiers | Greedy & optimization | Warm-up | `solveSoldierFerrying()` |
| 5 | Row and Column Exchanges | Matrix & geometry | Intermediate | `solveRowColumnExchanges()`, `sameLineSets()` |
| 6 | Predicting a Finger Count | Mathematical & logical | Warm-up | `solveFingerCounting()` |
| 7 | Bridge Crossing at Night | Graph algorithms | Advanced | `solveBridgeCrossing()` |
| 8 | Jigsaw Puzzle Assembly | Greedy & optimization | Warm-up | `solveJigsawAssembly()` |
| 9 | Mental Arithmetic | Mathematical & logical | Intermediate | `solveMentalArithmetic()` |
| 10 | A Fake Among Eight Coins | Searching & sorting | Intermediate | `solveFakeCoinSearch()` |
| 11 | A Stack of Fake Coins | Mathematical & logical | Intermediate | `solveFakeCoinStacks()` |
| 12 | Questionable Tiling | Backtracking | Advanced | `solveDominoTiling()` |
| 13 | Blocked Paths | Dynamic Programming | Intermediate | `solveBlockedGridPaths()` |
| 14 | Chessboard Reassembly | Matrix & geometry | Advanced | `solveChessboardReassembly()` |
| 15 | Tromino Tilings | Backtracking | Advanced | `solveTrominoTiling()` |
| 16 | Making Pancakes | Greedy & optimization | Intermediate | `solvePancakeScheduling()` |
| 17 | A King’s Reach | Graph algorithms | Intermediate | `solveKingsReach()` |
| 18 | A Corner-to-Corner Journey | Mathematical & logical | Warm-up | `solveKnightsJourney()` |
| 19 | Page Numbering | Mathematical & logical | Intermediate | `solvePageNumbering()` |
| 20 | Maximum Sum Descent | Dynamic Programming | Intermediate | `solveMaximumTrianglePath()` |
| 21 | Square Dissection | Matrix & geometry | Intermediate | `solveSquareDissection()` |
| 22 | Team Ordering | Graph algorithms | Intermediate | `solveTeamOrdering()` |
| 23 | Polish National Flag Problem | Searching & sorting | Intermediate | `solveFlagPartition()` |
| 24 | Chessboard Colorings | Matrix & geometry | Intermediate | `solveChessboardColoring()` |
| 25 | The Best Time to Be Alive | Mathematical & logical | Intermediate | `solveOverlappingLifetimes()` |
| 26 | Find the Rank | Mathematical & logical | Intermediate | `solveWordPermutationRank()` |
| 27 | The Icosian Game | Graph algorithms | Advanced | `solveHamiltonianCircuit()` |
| 28 | Figure Tracing | Graph algorithms | Advanced | `solveEulerTrail()` |
| 29 | Magic Square Revisited | Backtracking | Expert | `solveThreeByThreeMagicSquare()` |
| 30 | Cutting a Stick | Greedy & optimization | Warm-up | `solveStickCutting()` |

Of these, 8 are **fixed-input** puzzles whose classical setup is kept read-only (`fixedInput: true` — puzzles 1, 12, 14, 15, 18, 27, 28, 29); the remaining 22 expose editable inputs with the assignment's constants as defaults. Every fixed-input puzzle shows a **Fixed input** notice in its input panel, and its example presets remain clickable.

### Book puzzles #50–#90 (Levitin & Levitin, *Algorithmic Puzzles*)

All 41 book puzzles expose editable inputs with valid defaults.

| # | Title | Category | Difficulty | Java entry point |
|---|-------|----------|------------|------------------|
| 50 | Last Ball | Mathematical & logical | Warm-up | `solveLastBall()` |
| 51 | Missing Number | Mathematical & logical | Warm-up | `solveMissingNumber()` |
| 52 | Counting Triangles | Mathematical & logical | Warm-up | `countTriangles()` |
| 53 | Fake-Coin Detection with a Spring Scale | Searching & sorting | Intermediate | `findFakeCoin()` |
| 54 | Cutting a Rectangular Board | Greedy & optimization | Intermediate | `cutRectangularBoard()` |
| 55 | Odometer Puzzle | Mathematical & logical | Warm-up | `solveOdometer()` |
| 56 | Lining Up Recruits | Greedy & optimization | Intermediate | `arrangeRecruits()` |
| 57 | Fibonacci’s Rabbits Problem | Mathematical & logical | Warm-up | `fibonacciRabbits()` |
| 58 | Sorting Once, Sorting Twice | Searching & sorting | Intermediate | `sortTwice()` |
| 59 | Hats of Two Colors | Mathematical & logical | Intermediate | `solveHats()` |
| 60 | Squaring a Coin Triangle | Mathematical & logical | Intermediate | `squareCoinTriangle()` |
| 61 | Checkers on a Diagonal | Matrix & geometry | Intermediate | `checkersOnDiagonal()` |
| 62 | Picking Up Coins | Dynamic Programming | Intermediate | `collectCoins()` |
| 63 | Pluses and Minuses | Mathematical & logical | Warm-up | `plusesAndMinuses()` |
| 64 | Creating Octagons | Matrix & geometry | Advanced | `buildOctagons()` |
| 65 | Code Guessing | Searching & sorting | Intermediate | `guessCode()` |
| 66 | Remaining Number | Mathematical & logical | Warm-up | `remainingNumber()` |
| 67 | Averaging Down | Greedy & optimization | Intermediate | `averagingDown()` |
| 68 | Digit Sum | Mathematical & logical | Warm-up | `digitSumToMillion()` |
| 69 | Chips on Sectors | Mathematical & logical | Intermediate | `chipsOnSectors()` |
| 70 | Jumping into Pairs I | Greedy & optimization | Advanced | `jumpingIntoPairs()` |
| 71 | Marking Cells I | Matrix & geometry | Advanced | `markCellsEven()` |
| 72 | Marking Cells II | Matrix & geometry | Advanced | `markCellsOdd()` |
| 73 | Rooster Chase | Greedy & optimization | Advanced | `roosterChase()` |
| 74 | Site Selection | Mathematical & logical | Intermediate | `siteSelection()` |
| 75 | Gas Station Inspections | Greedy & optimization | Advanced | `gasStationTour()` |
| 76 | Efficient Rook | Searching & sorting | Intermediate | `efficientRook()` |
| 77 | Searching for a Pattern | Mathematical & logical | Warm-up | `searchingForPattern()` |
| 78 | Straight Tromino Tiling | Matrix & geometry | Intermediate | `tileWithTrominoes()` |
| 79 | Locker Doors | Mathematical & logical | Warm-up | `lockerDoors()` |
| 80 | The Prince’s Tour | Backtracking | Advanced | `princesTour()` |
| 81 | Celebrity Problem Revisited | Searching & sorting | Intermediate | `findCelebrity()` |
| 82 | Heads Up | Greedy & optimization | Intermediate | `headsUp()` |
| 83 | Restricted Tower of Hanoi | Mathematical & logical | Intermediate | `restrictedHanoi()` |
| 84 | Pancake Sorting | Searching & sorting | Intermediate | `pancakeSorting()` |
| 85 | Rumor Spreading I | Greedy & optimization | Intermediate | `rumorSpreadingOne()` |
| 86 | Rumor Spreading II | Greedy & optimization | Advanced | `rumorSpreadingTwo()` |
| 87 | Upside-Down Glasses | Mathematical & logical | Intermediate | `upsideDownGlasses()` |
| 88 | Toads and Frogs | Greedy & optimization | Intermediate | `toadsAndFrogs()` |
| 89 | Counter Exchange | Matrix & geometry | Advanced | `counterExchange()` |
| 90 | Seating Rearrangements | Mathematical & logical | Intermediate | `seatingRearrangements()` |

---

## Architecture

```
src/
  engine/
    types.ts            core contracts: Frame, SolveOutput, PuzzleLogic, InputError
    trace.ts            TraceCollector: frame recording + sampling for long runs
    categories.ts       the 7 categories
    catalog.ts          all 71 puzzle metadata entries (merges assignment + book)
    bookCatalog.ts      merges bookMeta1/2/3
    bookMeta1-3.ts      statement/objective/algorithm/concept/learning content for #50-#90
    bookView.ts         generic ViewSpec model for book visualizers
    bookInputs.ts       editable-input metadata for #50-#90
    javaSource.ts       verbatim assignment Java (#1-#30) merged with book Java (#50-#90)
    javaSourceBook.ts   per-puzzle AlgorithmicPuzzlesBook.java snippets (#50-#90), generated from reference/
    puzzles/
      p01.ts ... p30.ts      30 original engines
      p50.ts ... p90.ts      41 book engines
      bookKit.ts, bookUtil.ts  shared helpers for book engines
    engine.test.ts      118 tests for the original 30 puzzles and baseline parity
    book.test.ts        225 tests for catalog integrity, contract, validation, math checks
  components/
    workspace/          ProblemOverview, InputPanel, ExecutionControls, ResultsPanel,
                        LearningPanel, JavaSourcePanel
    viz/                primitives.tsx, set1-3.tsx (visualizers), book.tsx (ViewSpec renderer),
                        registry.ts (id -> visualizer)
    ui.tsx, Navbar.tsx, Footer.tsx
  pages/                Dashboard.tsx, Explorer.tsx, Workspace.tsx
  hooks/usePlayback.ts  trace playback (play/pause/step/seek/speed)
  context/ProgressContext.tsx  localStorage-backed progress
reference/
  Assignment3Puzzles.java   extracted verbatim from the assignment .docx (30 puzzles + main)
  original-output.txt       baseline stdout captured from the assignment program
  AlgorithmicPuzzlesBook.java  authored reference implementation for #50-#90 (41 methods)
scripts/
  extract-java.mjs      regenerates reference/Assignment3Puzzles.java (npm run extract:java)
  deploy-pages.mjs      builds the app and publishes dist/ to the gh-pages branch (npm run deploy)
  build-book-docx.py    builds the #50-#90 assignment Word document from the local #1-#30
                        document template and reference/AlgorithmicPuzzlesBook.java
                        (python scripts/build-book-docx.py; needs python-docx)
```

### Engine contract

Every puzzle is a pure module implementing `PuzzleLogic<Draft, Parsed>`:

```ts
type PuzzleLogic = {
  defaultDraft: Draft;
  presets?: { label: string; draft: Draft }[];
  parse(draft: Draft): Parsed;                 // throws InputError with a user-facing message
  solve(input: Parsed): SolveOutput;           // pure; same input -> same output
};

type SolveOutput = {
  frames: Frame[];        // ordered trace snapshots { step, title, detail?, state, important? }
  totalSteps: number;     // actions actually executed (before sampling)
  sampled: boolean;       // true if long traces were decimated for playback
  answer: string;
  answerLabel?: string;
  summary: string;
  checks?: { label: string; value: string; ok: boolean }[];  // computed, never hardcoded
  metrics: { label: string; value: string | number; hint?: string }[];
  explanation: string[];  // "why this is correct"
  javaOutput: string;     // console output of the reference Java for these inputs
};
```

- Visualizers consume `frames` only; they never re-implement the algorithm.
- `TraceCollector` keeps traces interactive: past **220 frames**, a long trace is sampled for display, always preserving the opening frames, the final frame, and frames marked `important: true` (e.g. placements, swaps, completions, impossible-proof milestones). `totalSteps` and the uncapped step indices in captions remain the real counts.
- All 343 tests enforce that default inputs and every preset produce a monotone trace whose final frame has `step === totalSteps - 1`, finite `answer`, at least 3 real boolean checks with `ok: true`, at least 2 metrics, at least 5 explanation bullets, and a non-empty `javaOutput`.

### Java sources: what is verbatim and what is authored

| Puzzles | File | Provenance |
|---------|------|-----------|
| #1–#30 | `reference/Assignment3Puzzles.java` (and `JAVA_SOURCE` in `src/engine/javaSource.ts`) | Extracted verbatim from the original assignment document (the `.docx` stays in the private project workspace and is not committed to the public repository). The docx itself is untouched. |
| #50–#90 | `reference/AlgorithmicPuzzlesBook.java` (and `JAVA_BOOK_SOURCE` in `src/engine/javaSourceBook.ts`) | **Authored reference implementation** written for this project, since the assignment ships Java only for the original 30 puzzles. |

For #50–#90, the algorithm names, invariants, formulas and edge conditions of the TypeScript engines are mirrored in `AlgorithmicPuzzlesBook.java` as plain JDK 17 code. `javaSourceBook.ts` is generated from that file: each puzzle's snippet is a complete `AlgorithmicPuzzlesBook` class with the method, its helpers and a `main` that calls it. Every one of the 41 snippets was compiled with `javac -encoding UTF-8`, executed, and its output compared to the puzzle's `javaOutput`; all 41 matched. `javaOutput` for a book puzzle is therefore the real output of that reference program for the chosen inputs, not text from a solutions manual.

The original Java for #1–#30 is never modified: the TypeScript engines re-implement its algorithms and, for default inputs, reproduce the baseline stdout lines in `reference/original-output.txt` (checked by the engine test suite).

---

## Testing

### Automated unit tests — `npm test`

```
 ✓ src/engine/engine.test.ts (118 tests)
 ✓ src/engine/book.test.ts   (225 tests)
 Test Files  2 passed (2)
      Tests  343 passed (343)
```

- **118 tests for the original 30 puzzles**: default-input stdout parity against the captured Java baseline, trace integrity, measured search sizes, all presets valid and reproducible, input validation/custom inputs, and per-puzzle mathematical spot checks.
- **225 tests for the 41 book puzzles**:
  - catalog integrity: exactly 71 puzzles (#1–#30, #50–#90), unique ids and slugs, every puzzle has metadata, logic and a registered visualizer, all 7 categories populated, valid difficulty, book learning content and `sourceMethod` matching `method() (AlgorithmicPuzzlesBook.java)`;
  - contract for defaults and every preset of every puzzle (trace, sampling, real checks, metrics, explanation depth, non-empty `javaOutput`, purity/determinism), plus coverage of `JAVA_BOOK_SOURCE` for #50–#90;
  - about 60 invalid-input cases verifying `InputError` with helpful messages;
  - mathematical spot checks (e.g. parity in P50, location numbering in P51, coin rounding in P53, rabbits recurrence in P57, sorting-by-twice in P58, code guessing in P65, tray averaging in P67, locker doors in P79, celebrity in P81, restricted Hanoi `3^n − 1` in P83, pancake flips in P84, gossip calls in P86, counter exchange in P89, Steinhaus–Johnson–Trotter in P90, ...).

### Static checks and build

- `npx tsc --noEmit` — clean.
- `npm run build` — succeeds (the only build note is Vite's standard >500 kB chunk-size warning for the bundled app; no errors).

### Browser verification (headless Chromium via CDP against `npm run preview`)

- **Desktop**: Dashboard, Explorer (71 cards, search e.g. "counter exchange" -> #89, "recruits" -> #56; category filters), workspace load/solve/unlock for all 30 original puzzles and all 41 book puzzles, presets, invalid inputs, Java tab and Learn tab, keyboard playback (Space, ←/→), progress persistence in `localStorage`.
- **Input/edge scenarios**: P67 edit a=16, V=4 -> 2; P65 code `1101001` -> 7 questions; P66 even target -> impossible by parity and target 0 rejected; P73 Farmer-first -> evades, Rooster-first -> captured in 13 farmer moves; P84 edit `1,2` -> sorted in 1 flip and duplicate stacks rejected; P89 n=3 -> 120 moves; P90 n=5 -> 119 swaps; P76 n=12 -> 23 moves.
- **Mobile (390 × 844)**: no horizontal overflow on Dashboard, Explorer and workspaces (P50, P89); P89 solves and unlocks on mobile.
- **Console**: zero browser console errors in desktop and mobile runs.
- **Subpath (GitHub Pages simulation)**: the production build was served from `/DSA-Puzzle-Lab/` and smoke-tested — app shell, favicon, stylesheet and fonts all load via relative paths, the Explorer lists 71 puzzles, P89 solves and unlocks, zero console errors.
- **Live site**: the browser suites were also run against the deployed GitHub Pages URL <https://ziasani.github.io/dsa-puzzle-lab/> — 87/87 checks on the original-30 suite, 79/79 checks on the full 71-puzzle suite (desktop + mobile), zero console errors.

---

## Limitations and deviations

1. **Book Java is an authored reference, not assignment material.** The original assignment document only contains Java for puzzles #1–#30; that code is preserved verbatim. For #50–#90 the Java shown in the "Java source" tab (`AlgorithmicPuzzlesBook.java`) and the `javaOutput` strings are an authored JDK 17 reference implementation that mirrors the TypeScript engines. It is not a copy of an official solutions manual. Each of the 41 per-puzzle snippets compiles, runs and matches `javaOutput`.
2. **Algorithms are preserved, not simplified into answers.** Original assignment algorithms, formulas, conditions and helpers are kept in the TypeScript engines. Some engines add instrumentation (trace frames, verification checks, metrics, explanation text) and validation around the algorithm; the core computation matches the Java. Where a puzzle statement has a subtle intended quantity, this is documented in the engine comments and the learning content (for example, P56 uses the intended average of absolute height differences while noting the signed telescoping reading in the book statement).
3. **Impossible or degenerate cases are reported honestly.** Where the chosen input has no solution, the results panel says so and the "checks" explain why (e.g. P66 even target amounts, P70 impossible configurations, P71/P72 unsolvable board parameters, P73 the rooster's evasion when the farmer moves first, small-n edge cases in P86). In those runs the app does not fabricate an answer.
4. **Fixed-input puzzles.** Puzzles 1, 12, 14, 15, 18, 27, 28 and 29 intentionally keep the classical fixed setup from the assignment and are marked `fixedInput: true`; the overview states this. All other puzzles (including every book puzzle) accept user inputs.
5. **Trace sampling.** Runs longer than 220 frames are decimated for playback; the full step count (`totalSteps`) is still shown and key/final frames are always kept. The scrubber therefore moves in real, possibly non-consecutive step indices for very long traces. Examples: P76 n=12 shows 23 moves, P89 n=3 shows 120 moves, P90 n=5 shows 119 swaps, P83 `3^n − 1` grows exponentially and is represented compactly.
6. **Input bounds.** Editable inputs are bounded (shown in hints/validation) so that every browser-side simulation stays fast and interactive; numeric edge cases outside those ranges are rejected with a clear message rather than freezing the UI. Some puzzles use `BigInt`/`BigInteger`-style handling in TS (`p77`) or huge counters to stay exact.
7. **P29 is the only "Expert" puzzle**; the difficulty labels are editorial.
8. **Progress is local.** Solved/explored state lives in `localStorage` of the current browser only; there is no account, cloud sync or sharing.
9. **Assignment `.docx` files are not committed.** They carry personal submission details, so `*.docx` is ignored and both the original #1–#30 document (which `scripts/build-book-docx.py` also uses as its formatting template) and the generated #50–#90 document stay in the local workspace only. The extracted Java, the authored Java reference and the generator script are committed.
10. **GitHub Pages hosting is static.** The site is a static client-side bundle; there is no server-side component, and the first deployment of a new Pages site can take a minute or two to become reachable while GitHub provisions the certificate.

---

## Credits

- Original assignment puzzles and Java program: *DSA Assignment No. 3* (Zia Ullah Sani).
- Book puzzles #50–#90: Anany Levitin & Maria Levitin, *Algorithmic Puzzles*, Oxford University Press, 2011. Statements are summarized/adapted for the interactive workspace; the app's learning notes and reference implementations are original.
- Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide and Recharts.

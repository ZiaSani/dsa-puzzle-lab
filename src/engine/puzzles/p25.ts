// Puzzle 25 — The Best Time to Be Alive
// Java: Assignment3Puzzles.solveOverlappingLifetimes()
// Original data (birth, death):
//   Galileo 1564-1642, Newton 1643-1727, Leibniz 1646-1716,
//   Euler 1707-1783, Gauss 1777-1855, Faraday 1791-1867
//   events: (birth, +1) and (death, -1); sort by year, then type ascending so a
//   death (0) is processed before a birth (1) in the same year.
//   sweep: current += (type == 1 ? +1 : -1);
//          if (current > max) { max = current; peakStart = year; peakEnd = nextEventYear; }
// Translation notes:
//  - The scientist list is editable (1..12 people). Event sorting, the strict ">"
//    update and the "next event year" rule for peakEnd are unchanged.
//  - A window is [peakStart, peakEnd) in the sense of "alive strictly between the
//    two event years": someone who dies in year Y is not alive after Y, and someone
//    born in Y is not alive before Y. Deaths sort before births on the same year.
import { InputError, TraceCollector, type PuzzleLogic, type SolveOutput } from '../types';

export type Scientist = { name: string; birth: number; death: number };
export type P25Draft = { scientists: Scientist[] };
export type P25Input = { scientists: Scientist[] };

export const P25_DEFAULT: Scientist[] = [
  { name: 'Galileo Galilei', birth: 1564, death: 1642 },
  { name: 'Isaac Newton', birth: 1643, death: 1727 },
  { name: 'Gottfried Leibniz', birth: 1646, death: 1716 },
  { name: 'Leonhard Euler', birth: 1707, death: 1783 },
  { name: 'Carl Gauss', birth: 1777, death: 1855 },
  { name: 'Michael Faraday', birth: 1791, death: 1867 },
];

export type P25Event = { year: number; type: 0 | 1; who: number; name: string }; // type 1 = birth, 0 = death

export type P25State = {
  phase: 'init' | 'event' | 'done';
  scientists: Scientist[];
  events: P25Event[];
  eventIndex: number; // index of last processed event (-1 before start)
  alive: number[]; // indices of scientists alive after the processed event
  current: number;
  max: number;
  peakStart: number;
  peakEnd: number;
  births: number;
  deaths: number;
  peakRecorded?: boolean;
  event?: P25Event;
};

const clonePeople = (s: Scientist[]) => s.map((p) => ({ ...p }));

function parse(draft: P25Draft): P25Input {
  const list = draft.scientists;
  if (!Array.isArray(list) || list.length < 1 || list.length > 12) throw new InputError('Enter between 1 and 12 scientists.');
  const names = new Set<string>();
  const clean: Scientist[] = list.map((p, i) => {
    const name = String(p?.name ?? '').trim();
    if (name === '') throw new InputError(`Scientist ${i + 1} needs a name.`);
    if (name.length > 26) throw new InputError(`"${name}" is too long — keep names under 26 characters.`);
    if (names.has(name.toLowerCase())) throw new InputError(`"${name}" appears twice. Give each scientist a distinct name.`);
    names.add(name.toLowerCase());
    const { birth, death } = p;
    if (typeof birth !== 'number' || typeof death !== 'number' || Number.isNaN(birth) || Number.isNaN(death) || !Number.isInteger(birth) || !Number.isInteger(death)) {
      throw new InputError(`Birth and death years for ${name} must be whole numbers.`);
    }
    if (birth < -5000 || death > 3000) throw new InputError(`Years for ${name} must lie between −5000 and 3000.`);
    if (birth >= death) throw new InputError(`${name}: birth year ${birth} must be earlier than death year ${death}.`);
    return { name, birth, death };
  });
  return { scientists: clean };
}

function buildEvents(scientists: Scientist[]): P25Event[] {
  const events: P25Event[] = [];
  scientists.forEach((p, i) => {
    events.push({ year: p.birth, type: 1, who: i, name: p.name });
    events.push({ year: p.death, type: 0, who: i, name: p.name });
  });
  events.sort((a, b) => (a.year !== b.year ? a.year - b.year : a.type - b.type));
  return events;
}

function solve(input: P25Input): SolveOutput {
  const scientists = clonePeople(input.scientists);
  const events = buildEvents(scientists);
  const tr = new TraceCollector();

  let currentLivingCount = 0;
  let maximumLivingCount = 0;
  let peakStartYear = 0;
  let peakEndYear = 0;
  const alive: number[] = [];
  let births = 0;
  let deaths = 0;

  const snap = (phase: P25State['phase'], eventIndex: number, extra?: Partial<P25State>): P25State => ({
    phase,
    scientists: clonePeople(scientists),
    events: events.map((e) => ({ ...e })),
    eventIndex,
    alive: [...alive],
    current: currentLivingCount,
    max: maximumLivingCount,
    peakStart: peakStartYear,
    peakEnd: peakEndYear,
    births,
    deaths,
    ...extra,
  });

  tr.push(
    'Create birth (+1) and death (−1) events',
    snap('init', -1),
    {
      detail: `${scientists.length} scientist${scientists.length === 1 ? '' : 's'} → ${events.length} events. Sorting rule: earlier year first; for equal years a death (type 0) comes before a birth (type 1), so someone dying and someone being born in year Y do not overlap.`,
    },
  );

  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const delta = e.type === 1 ? 1 : -1;
    currentLivingCount += delta;
    if (e.type === 1) {
      births++;
      alive.push(e.who);
    } else {
      deaths++;
      const idx = alive.indexOf(e.who);
      if (idx >= 0) alive.splice(idx, 1);
    }
    let recorded = false;
    let verb = '';
    if (currentLivingCount > maximumLivingCount) {
      maximumLivingCount = currentLivingCount;
      peakStartYear = e.year;
      peakEndYear = i + 1 < events.length ? events[i + 1].year : peakStartYear;
      recorded = true;
      verb = `new maximum ${maximumLivingCount}, peak window (${peakStartYear}, ${peakEndYear})`;
    }
    const nextYear = i + 1 < events.length ? events[i + 1].year : null;
    tr.push(
      `${e.year}: ${e.type === 1 ? 'birth' : 'death'} of ${e.name} (${delta > 0 ? '+1' : '−1'}) → alive ${currentLivingCount}`,
      snap('event', i, { event: { ...e }, peakRecorded: recorded }),
      {
        detail: `currentLivingCount = ${currentLivingCount}. ${
          recorded
            ? `This beats the previous maximum, so max = ${maximumLivingCount}, peakStart = ${peakStartYear} and peakEnd = ${peakEndYear} (the year of the next event${i + 1 < events.length ? '' : '; none left, so peakStart is reused'}).`
            : `Not strictly greater than the current maximum ${maximumLivingCount}, so the recorded window does not change.`
        } Live after this event: ${alive.length ? alive.map((w) => scientists[w].name).join(', ') : 'nobody'}.${nextYear === null ? ' All events processed.' : ` Next event year: ${nextYear}.`}`,
        important: recorded || i === events.length - 1,
      },
    );
  }

  tr.push(
    `Maximum alive = ${maximumLivingCount} during (${peakStartYear}, ${peakEndYear})`,
    snap('done', events.length - 1),
    {
      detail: `Sweep complete: ${births} births and ${deaths} deaths processed. The maximum number of people alive at once is ${maximumLivingCount}, first reached in ${peakStartYear} and lasting until the next event in ${peakEndYear}.`,
      important: true,
    },
  );

  const javaOutput = `  Sample (${scientists.length} scientists): max alive = ${maximumLivingCount} during (${peakStartYear}, ${peakEndYear})`;

  // Randomised-style verification: check every pair of consecutive event years via a candidate "midpoint".
  // The count at a time t strictly inside (y_i, y_{i+1}) is the number of births <= y_i minus deaths <= y_i.
  let bruteMax = 0;
  let bruteStart = 0;
  let bruteEnd = 0;
  const boundaries = Array.from(new Set(events.map((e) => e.year))).sort((a, b) => a - b);
  for (let k = 0; k + 1 < boundaries.length; k++) {
    const lo = boundaries[k];
    const hi = boundaries[k + 1];
    // choose 2*t = lo + hi (midpoint) to avoid floats: compare 2*birth <= lo+hi and 2*death > lo+hi
    const mid2 = lo + hi;
    let count = 0;
    for (const p of scientists) if (2 * p.birth <= mid2 && 2 * p.death > mid2) count++;
    if (count > bruteMax) {
      bruteMax = count;
      bruteStart = lo;
      bruteEnd = hi;
    }
  }
  const bruteOk = bruteMax === maximumLivingCount && bruteStart === peakStartYear && bruteEnd === peakEndYear;

  const frames = tr.finish();
  return {
    ...frames,
    answer: `Max ${maximumLivingCount} alive during (${peakStartYear}, ${peakEndYear})`,
    answerLabel: 'Peak overlapping lifetimes',
    summary: `Sweeping the ${events.length} birth/death events in year order (deaths before births in the same year) shows at most ${maximumLivingCount} people alive at once, first reached in ${peakStartYear}; the next event is in ${peakEndYear}.`,
    checks: [
      { label: 'Events processed', value: `${events.length} = 2 × ${scientists.length}`, ok: events.length === 2 * scientists.length },
      { label: 'Maximum alive', value: `${maximumLivingCount}`, ok: maximumLivingCount >= 1 },
      { label: 'Peak window (start, next event)', value: `(${peakStartYear}, ${peakEndYear})`, ok: peakEndYear >= peakStartYear },
      { label: 'Independent midpoint spot-check agrees', value: `${bruteMax} alive during (${bruteStart}, ${bruteEnd})`, ok: bruteOk },
    ],
    metrics: [
      { label: 'Scientists', value: scientists.length },
      { label: 'Events swept', value: events.length },
      { label: 'Max alive', value: maximumLivingCount },
      { label: 'Peak start', value: peakStartYear },
      { label: 'Peak end', value: peakEndYear },
    ],
    explanation: [
      'A person is alive strictly between their birth year and death year. We want the maximum number of intervals (lifespans) that overlap at a single moment, i.e. the busiest time in history.',
      'Sweep-line: turn each lifespan into two events — birth (+1) at birth year and death (−1) at death year. Sort events by year, and for equal years process deaths (type 0) before births (type 1). This ordering is the Java comparator Integer.compare(a[1], b[1]).',
      'Walk the sorted events keeping currentLivingCount. Since nobody is alive exactly at a boundary year under this ordering (a death at Y removes the person before any birth at Y is added), the count between two consecutive event years is constant and equals the running count after the earlier event.',
      'Whenever the count strictly exceeds the previous maximum, record max, peakStartYear = current event year, and peakEndYear = the year of the next event. The window (peakStartYear, peakEndYear) is therefore the stretch of time over which this maximum is held — the original Java uses events.get(i + 1)[0] for it.',
      'Because the count only changes at event years, checking the state after every event is exhaustive: the largest count seen is the global maximum, and it is first reached at peakStartYear.',
      'Sorting costs O(n log n) for 2n events and the sweep is O(n); space is O(n). The original comment says deaths sort before births "on same year" so that the peak window stays tight.',
    ],
    javaOutput,
  };
}

export const p25: PuzzleLogic<P25Draft, P25Input> = {
  defaultDraft: { scientists: clonePeople(P25_DEFAULT) },
  presets: [
    { label: 'Java sample (6 scientists)', draft: { scientists: clonePeople(P25_DEFAULT) } },
    {
      label: 'Same-year handover (death before birth)',
      draft: {
        scientists: [
          { name: 'Ada Lovelace', birth: 1815, death: 1852 },
          { name: 'Charles Babbage', birth: 1791, death: 1852 },
          { name: 'Alan Turing', birth: 1852, death: 1954 },
        ],
      },
    },
    {
      label: 'Three overlapping lives',
      draft: {
        scientists: [
          { name: 'A. Early', birth: 1900, death: 1980 },
          { name: 'B. Middle', birth: 1920, death: 1990 },
          { name: 'C. Late', birth: 1940, death: 2000 },
          { name: 'D. Outlier', birth: 2001, death: 2020 },
        ],
      },
    },
  ],
  parse,
  solve,
};

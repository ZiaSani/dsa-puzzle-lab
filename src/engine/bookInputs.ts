/**
 * Input editor metadata for the 41 book puzzles (#50–#90).
 * Each entry lists the editable fields of the puzzle's draft. The generic
 * BookEditor in InputPanel renders a number input for numeric draft values and
 * a text input otherwise; validation and defaults live in each puzzle's
 * parse()/defaultDraft/presets.
 */
export type BookField = {
  key: string;
  label: string;
  hint: string;
  placeholder?: string;
  min?: number;
  max?: number;
  /** Only for P73: a choice between the two first movers. */
  options?: { value: string; label: string }[];
};

export const BOOK_INPUTS: Record<number, BookField[]> = {
  50: [
    { key: 'black', label: 'Black balls', hint: '0–40. Java default: 20.', min: 0, max: 40 },
    { key: 'white', label: 'White balls', hint: '0–40. Java default: 16. At least one ball in total.', min: 0, max: 40 },
  ],
  51: [
    { key: 'n', label: 'Jack recites numbers 1 to n', hint: '2–120. Default n = 100 (99 recited numbers).', min: 2, max: 120 },
    { key: 'missing', label: 'The one number Jack hides', hint: '1–n. Default 37. Jill recovers it as n(n+1)/2 minus the recited sum.', min: 1 },
  ],
  52: [
    { key: 'n', label: 'Iterations (n)', hint: '1–40. The equilateral triangle grows with 3n(n−1) + 1 small triangles after n iterations.', min: 1, max: 40 },
  ],
  53: [
    { key: 'n', label: 'Number of coins', hint: '2–64. Java default: 12. One coin is fake.', min: 2, max: 64 },
    { key: 'fake', label: 'Fake coin position', hint: '1–n. Default 5.', min: 1 },
    { key: 'genuine', label: 'Genuine coin weight', hint: '1–50. Default 10.', min: 1, max: 50 },
    { key: 'fakeWeight', label: 'Fake coin weight', hint: '1–100 and different from the genuine weight. Default 12.', min: 1, max: 100 },
  ],
  54: [
    { key: 'rows', label: 'Rows (m)', hint: '1–16. Default 5.', min: 1, max: 16 },
    { key: 'cols', label: 'Columns (n)', hint: '1–16. Default 7. Stacked-piece cutting needs ⌈log₂ m⌉ + ⌈log₂ n⌉ cuts.', min: 1, max: 16 },
  ],
  55: [
    { key: 'digits', label: 'Odometer digits', hint: '1–8. Default 6 (000000–999999).', min: 1, max: 8 },
  ],
  56: [
    { key: 'heightsText', label: 'Recruit heights in cm', hint: 'Comma-separated, 3–10 values each 100–230. Default 160, 164, 168, 172, 176, 180, 190.', placeholder: '160, 164, 168, 172, 176, 180, 190' },
  ],
  57: [
    { key: 'months', label: 'Months', hint: '1–30. Default 12 (Fibonacci’s rabbits: R(12) = 233 pairs at the end of the year).', min: 1, max: 30 },
  ],
  58: [
    { key: 'seed', label: 'Shuffle seed', hint: '1–9999. Default 7. The same seed always produces the same shuffled 52-card deck.', min: 1, max: 9999 },
  ],
  59: [
    { key: 'black', label: 'Black hats', hint: '1–(prisoners − 1). Default 4 of 12 prisoners; the rest are white.', min: 1 },
  ],
  60: [
    { key: 'n', label: 'Triangle size (n)', hint: '2–12. Default 4. Minimum coins moved is ⌊n/2⌋·⌈n/2⌉.', min: 2, max: 12 },
  ],
  61: [
    { key: 'n', label: 'Board size (n × n)', hint: '4–14. Default 8. Every move drops two checkers one square.', min: 4, max: 14 },
  ],
  62: [
    { key: 'gridText', label: 'Coin grid', hint: 'Rows separated by “;”, 1 = coin, 0 = empty, 2–10 rows and columns. Default 5×6 grid.', placeholder: '100101;010100;101010;001001;100010' },
  ],
  63: [
    { key: 'n', label: 'Numbers 1 to n', hint: '1–60. Default 7. A signed sum of 0 exists exactly when n mod 4 is 0 or 3.', min: 1, max: 60 },
  ],
  64: [
    { key: 'pointsText', label: 'Points (x,y)', hint: 'Comma-separated coordinate pairs separated by semicolons; at least 72 distinct points, no three collinear (up to 400). Default: 200 points on a parabola.', placeholder: '0,0; 1,1; 2,4; …' },
  ],
  65: [
    { key: 'code', label: 'Secret binary code', hint: '2–8 bits of 0/1. Default 10110. Questions are balanced codes; answers are match counts.', placeholder: '10110' },
  ],
  66: [
    { key: 'target', label: 'Requested remaining number', hint: '1–49. Default 37. The final number must have the parity of 1+2+…+50 = 1275 (odd).', min: 1, max: 49 },
  ],
  67: [
    { key: 'a', label: 'Initial amount a (pints)', hint: '1–1000. Default 16.', min: 1, max: 1000 },
    { key: 'vessels', label: 'Vessels', hint: '2–10. Default 10. Best final amount for the big vessel is a / 2^(V−1) (rounded to what the halving operations produce).', min: 2, max: 10 },
  ],
  68: [
    { key: 'digits', label: 'Numbers 1 to 10^d − 1', hint: '1–8. Default 6 (1 to a million, inclusive of 1,000,000). Sum of digits = 45·d·10^(d−1) + 1.', min: 1, max: 8 },
  ],
  69: [
    { key: 'n', label: 'Sectors n', hint: '2–16. Default 7. Solvable exactly when n is odd or n ≡ 0 (mod 4).', min: 2, max: 16 },
  ],
  70: [
    { key: 'n', label: 'Coins n', hint: '2–40. Default 8. Pairs can be formed exactly when n is even and n ≥ 8.', min: 2, max: 40 },
  ],
  71: [
    { key: 'n', label: 'Marked cells n', hint: '1–30. Default 11. Each marked cell needs a positive even number of marked orthogonal neighbours (2 or 4).', min: 1, max: 30 },
  ],
  72: [
    { key: 'n', label: 'Marked cells n', hint: '1–24. Default 10. Each marked cell needs an odd number of marked orthogonal neighbours; possible exactly for even n.', min: 1, max: 24 },
  ],
  73: [
    {
      key: 'first',
      label: 'Who moves first?',
      hint: 'Default: rooster. On the 8×8 board the farmer starts at F = (1, 1) and the rooster at R = (8, 8); capture means the farmer moves onto the rooster.',
      options: [
        { value: 'rooster', label: 'Rooster' },
        { value: 'farmer', label: 'Farmer' },
      ],
    },
  ],
  74: [
    { key: 'pointsText', label: 'House coordinates (x,y)', hint: 'Comma-separated pairs separated by semicolons; 1–40 distinct integer points. Default: 10 houses. The optimum is a coordinate-wise median.', placeholder: '1,2; 4,6; …' },
  ],
  75: [
    { key: 'n', label: 'Gas stations n', hint: '2–12. Default 6. Station 1 is visited twice, station n twice, every other station once.', min: 2, max: 12 },
  ],
  76: [
    { key: 'n', label: 'Board size (n × n)', hint: '2–12. Default 5. Optimal rook tour: 2n − 1 moves.', min: 2, max: 12 },
  ],
  77: [
    { key: 'k', label: 'Number of 1s (k)', hint: '1–18. Default 9 (last decimal pyramid). k = 10 is the first decimal failure.', min: 1, max: 18 },
  ],
  78: [
    { key: 'n', label: 'Board size (n × n)', hint: '3–12. Default 5. A monomino is used iff n is not divisible by 3.', min: 3, max: 12 },
  ],
  79: [
    { key: 'n', label: 'Locker doors n', hint: '1–100. Default 20. Doors left open are exactly the perfect squares ≤ n: ⌊√n⌋ of them.', min: 1, max: 100 },
  ],
  80: [
    { key: 'n', label: 'Board size (n × n)', hint: '1–8. Default 8. The prince moves right, down, or diagonally up-left; n = 8 uses the book’s tour, smaller n are searched by Warnsdorff DFS.', min: 1, max: 8 },
  ],
  81: [
    { key: 'knowsText', label: 'Knows matrix', hint: 'Rows separated by “;” (or new lines), entries 0/1. Entry (i, j) = 1 means person i knows person j. 1–10 people. Default: 5×5 matrix with person 3 as the celebrity.', placeholder: '0 1 1 0 1; 1 0 1 0 0; 0 0 0 0 0; 0 1 1 0 1; 1 0 1 1 0' },
  ],
  82: [
    { key: 'coins', label: 'Row of coins (H = heads, T = tails)', hint: '1–24 letters H/T, left to right. Default THHTTHTH. Minimum moves = number of maximal tail runs.', placeholder: 'THHTTHTH' },
  ],
  83: [
    { key: 'n', label: 'Number of disks', hint: '1–8. Default 4. Every move must touch the middle peg: minimum 3^n − 1 moves.', min: 1, max: 8 },
  ],
  84: [
    { key: 'pancakes', label: 'Pancake stack, bottom first', hint: '2–8 distinct sizes 1–8, comma-separated. Default 3,1,4,2,6,5. Each flip reverses a suffix (spatula under a pancake).', placeholder: '3,1,4,2,6,5' },
  ],
  85: [
    { key: 'n', label: 'People (n)', hint: '1–12. Default 5. Each message has one addressee: minimum 2n − 2 messages (0 for n = 1).', min: 1, max: 12 },
  ],
  86: [
    { key: 'n', label: 'People (n)', hint: '1–12. Default 6. Bilateral calls: minimum 0, 1, 3 for n = 1, 2, 3 and 2n − 4 for n ≥ 4.', min: 1, max: 12 },
  ],
  87: [
    { key: 'n', label: 'Glasses (n)', hint: '1–12. Default 6. Each move turns over exactly n − 1 glasses; solvable iff n is even, in exactly n moves.', min: 1, max: 12 },
  ],
  88: [
    { key: 'n', label: 'Toads (and Frogs) n', hint: '1–7. Default 3. Line length 2n + 1. Greedy optimum: n² + 2n moves (n² jumps, 2n slides).', min: 1, max: 7 },
  ],
  89: [
    { key: 'n', label: 'Board parameter n', hint: '1–5. Default 2. Board (2n+1)×(2n+1). Total moves 2n(n+1)(n+2), reduced to 2n + 2 one-dimensional Toads-and-Frogs runs.', min: 1, max: 5 },
  ],
  90: [
    { key: 'n', label: 'Children (n)', hint: '1–6. Default 4. Lists all n! seatings with n! − 1 adjacent swaps (Steinhaus–Johnson–Trotter).', min: 1, max: 6 },
  ],
};

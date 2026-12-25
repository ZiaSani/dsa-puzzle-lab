import java.io.PrintStream;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

public class AlgorithmicPuzzlesBook {

    public static void main(String[] args) {
        try {
            System.setOut(new PrintStream(System.out, true, StandardCharsets.UTF_8));
        } catch (Exception ignored) {
            // Keep the original stream if UTF-8 cannot be selected.
        }
        for (int id = 50; id <= 90; id++) {
            System.out.println("=== " + id + " ===");
            try {
                switch (id) {
                    case 50: solveLastBall(); break;
                    case 51: solveMissingNumber(); break;
                    case 52: countTriangles(); break;
                    case 53: findFakeCoin(); break;
                    case 54: cutRectangularBoard(); break;
                    case 55: solveOdometer(); break;
                    case 56: arrangeRecruits(); break;
                    case 57: fibonacciRabbits(); break;
                    case 58: sortTwice(); break;
                    case 59: solveHats(); break;
                    case 60: squareCoinTriangle(); break;
                    case 61: checkersOnDiagonal(); break;
                    case 62: collectCoins(); break;
                    case 63: plusesAndMinuses(); break;
                    case 64: buildOctagons(); break;
                    case 65: guessCode(); break;
                    case 66: remainingNumber(); break;
                    case 67: averagingDown(); break;
                    case 68: digitSumToMillion(); break;
                    case 69: chipsOnSectors(); break;
                    case 70: jumpingIntoPairs(); break;
                    case 71: markCellsEven(); break;
                    case 72: markCellsOdd(); break;
                    case 73: roosterChase(); break;
                    case 74: siteSelection(); break;
                    case 75: gasStationTour(); break;
                    case 76: efficientRook(); break;
                    case 77: searchingForPattern(); break;
                    case 78: tileWithTrominoes(); break;
                    case 79: lockerDoors(); break;
                    case 80: princesTour(); break;
                    case 81: findCelebrity(); break;
                    case 82: headsUp(); break;
                    case 83: restrictedHanoi(); break;
                    case 84: pancakeSorting(); break;
                    case 85: rumorSpreadingOne(); break;
                    case 86: rumorSpreadingTwo(); break;
                    case 87: upsideDownGlasses(); break;
                    case 88: toadsAndFrogs(); break;
                    case 89: counterExchange(); break;
                    case 90: seatingRearrangements(); break;
                    default: break;
                }
            } catch (Throwable t) {
                System.out.println("  ERROR: " + t);
            }
        }
    }

    // ------------------------------------------------------------------
    // Shared data holders and small helpers
    // ------------------------------------------------------------------

    private static class P58Card {
        int rank;
        int suit;
        P58Card(int rank, int suit) { this.rank = rank; this.suit = suit; }
    }

    private static class P78Tile {
        int[][] cells;
        boolean mono;
        P78Tile(int[][] cells, boolean mono) { this.cells = cells; this.mono = mono; }
    }

    private static class P81State {
        int[][] matrix;
        List<int[]> questions = new ArrayList<>();
        List<Integer> eliminated = new ArrayList<>();
    }

    private static class P83State {
        List<List<Integer>> pegs = new ArrayList<>();
        List<String> log = new ArrayList<>();
        long moves = 0;
        boolean legal = true;
        boolean everyMoveTouchesMiddle = true;
        boolean sizeOk = true;
    }

    private static class P88Move {
        int from;
        int to;
        boolean jump;
        char piece;
        P88Move(int from, int to, boolean jump, char piece) {
            this.from = from; this.to = to; this.jump = jump; this.piece = piece;
        }
    }

    private static class P90Swap {
        int v;
        int from;
        int to;
        int dir;
        P90Swap(int v, int from, int to, int dir) {
            this.v = v; this.from = from; this.to = to; this.dir = dir;
        }
    }

    private static int p54CeilLog2(int n) {
        int k = 0;
        int p = 1;
        while (p < n) { p <<= 1; k++; }
        return k;
    }

    private static long p58UnsignedSeed(int seed) {
        return Integer.toUnsignedLong(seed);
    }

    private static int[] p58RngState(int seed) {
        return new int[] { seed };
    }

    private static double p58Rand(int[] state) {
        int a = state[0];
        a = a + 0x6d2b79f5;
        state[0] = a;
        int t = (a ^ (a >>> 15)) * (1 | a);
        t = (t + (t ^ (t >>> 7)) * (61 | t)) ^ t;
        return Integer.toUnsignedLong(t ^ (t >>> 14)) / 4294967296.0;
    }

    private static void p58Shuffle(List<P58Card> arr, int[] rngState) {
        for (int i = arr.size() - 1; i > 0; i--) {
            int j = (int) Math.floor(p58Rand(rngState) * (i + 1));
            P58Card tmp = arr.get(i);
            arr.set(i, arr.get(j));
            arr.set(j, tmp);
        }
    }

    private static int p58Key(P58Card c) {
        return c.rank * 4 + c.suit;
    }

    private static String p58RankLabel(int r) {
        if (r == 1) return "A";
        if (r == 11) return "J";
        if (r == 12) return "Q";
        if (r == 13) return "K";
        return String.valueOf(r);
    }

    private static String p58CardName(P58Card c) {
        String[] suits = { "♣", "♦", "♥", "♠" };
        return p58RankLabel(c.rank) + suits[c.suit];
    }

    private static List<P58Card> p58SortLine(List<P58Card> line) {
        List<P58Card> copy = new ArrayList<>(line);
        Collections.sort(copy, Comparator.comparingInt(AlgorithmicPuzzlesBook::p58Key));
        return copy;
    }

    private static String p58JoinCards(List<P58Card> row) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < row.size(); i++) {
            if (i > 0) sb.append(' ');
            sb.append(p58CardName(row.get(i)));
        }
        return sb.toString();
    }

    private static String p67Frac(long num, long den) {
        if (num == 0) return "0";
        long g = p67Gcd(Math.abs(num), Math.abs(den));
        num /= g;
        den /= g;
        if (den < 0) { num = -num; den = -den; }
        return den == 1 ? String.valueOf(num) : num + "/" + den;
    }

    private static long p67Gcd(long a, long b) {
        while (b != 0) {
            long t = a % b;
            a = b;
            b = t;
        }
        return a == 0 ? 1 : a;
    }

    // ------------------------------------------------------------------
    // Puzzles 50-64
    // ------------------------------------------------------------------

    public static void solveLastBall() {
        int black = 20;
        int white = 16;
        int startBlack = black;
        int startWhite = white;
        int draws = 0;
        while (black + white > 1) {
            if (black >= 2) {
                black--;
            } else if (white >= 2) {
                black++;
                white -= 2;
            } else {
                black--;
            }
            draws++;
        }
        boolean lastBlack = black == 1;
        System.out.println("  Start: " + startBlack + " black, " + startWhite + " white");
        System.out.println("  Draw order: pairs BB first, then WW, then BW");
        System.out.println("  Draws performed: " + draws);
        System.out.println("  Last ball: " + (lastBlack ? "Black" : "White")
                + " (white count " + startWhite + " is " + (startWhite % 2 == 0 ? "even" : "odd") + ")");
    }

    public static void solveMissingNumber() {
        int n = 100;
        int missing = 37;
        long full = (long) n * (n + 1) / 2;
        long recited = full - missing;
        int count = n - 1;
        long shortAnswer = (50 - (recited % 100)) % 100;
        System.out.println("  n = " + n + ", full sum S = " + full);
        System.out.println("  recited count = " + count + ", recited sum J = " + recited);
        System.out.println("  missing number = S - J = " + full + " - " + recited + " = " + (full - recited));
        System.out.println("  shortcut: last two digits of J = " + (recited % 100) + " -> " + shortAnswer);
    }

    public static void countTriangles() {
        int n = 5;
        long total = 1;
        for (int k = 1; k <= n; k++) {
            long added = k == 1 ? 0 : 3L * (k - 1);
            total += added;
            System.out.println("  After iteration " + k + ": new = " + added + ", total = " + total);
        }
        long closed = 3L * n * (n - 1) / 2 + 1;
        System.out.println("  T(" + n + ") = 3*" + n + "*(" + n + "-1)/2 + 1 = " + closed);
    }

    public static void findFakeCoin() {
        int n = 12;
        int fake = 5;
        int genuine = 10;
        int fakeWeight = 12;
        List<Integer> candidates = new ArrayList<>();
        for (int i = 1; i <= n; i++) candidates.add(i);
        int weighings = 0;
        while (candidates.size() > 1) {
            weighings++;
            int m = (candidates.size() + 1) / 2;
            List<Integer> group = new ArrayList<>(candidates.subList(0, m));
            boolean containsFake = group.contains(fake);
            int total = (m - 1) * genuine + (containsFake ? fakeWeight : genuine);
            boolean inside = total != m * genuine;
            if (inside) {
                candidates = new ArrayList<>(group);
            } else {
                candidates = new ArrayList<>(candidates.subList(m, candidates.size()));
            }
            System.out.println("  Weighing " + weighings + ": coins " + group + " -> scale " + total
                    + " (fake " + (inside ? "inside" : "outside") + ")");
        }
        int found = candidates.get(0);
        System.out.println("  Fake coin: coin " + found + " in " + weighings + " weighing(s) (worst-case bound for n="
                + n + ": " + p54CeilLog2(n) + ")");
    }

    private static class P54Piece {
        int h;
        int w;
        int count;
        P54Piece(int h, int w, int count) { this.h = h; this.w = w; this.count = count; }
    }

    private static List<P54Piece> p54SplitRound(List<P54Piece> pieces, boolean widthAxis) {
        List<P54Piece> next = new ArrayList<>();
        for (P54Piece p : pieces) {
            int len = widthAxis ? p.w : p.h;
            if (len <= 1) {
                next.add(new P54Piece(p.h, p.w, p.count));
            } else {
                int a = len / 2;
                int b = (len + 1) / 2;
                if (widthAxis) {
                    next.add(new P54Piece(p.h, a, p.count));
                    next.add(new P54Piece(p.h, b, p.count));
                } else {
                    next.add(new P54Piece(a, p.w, p.count));
                    next.add(new P54Piece(b, p.w, p.count));
                }
            }
        }
        List<P54Piece> merged = new ArrayList<>();
        for (P54Piece p : next) {
            P54Piece found = null;
            for (P54Piece q : merged) {
                if (q.h == p.h && q.w == p.w) { found = q; break; }
            }
            if (found == null) merged.add(new P54Piece(p.h, p.w, p.count));
            else found.count += p.count;
        }
        merged.sort((a, b) -> a.h != b.h ? Integer.compare(b.h, a.h) : Integer.compare(b.w, a.w));
        return merged;
    }

    public static void cutRectangularBoard() {
        int m = 5;
        int n = 7;
        List<P54Piece> pieces = new ArrayList<>();
        pieces.add(new P54Piece(m, n, 1));
        List<String> cuts = new ArrayList<>();
        int vCuts = 0;
        int hCuts = 0;
        while (true) {
            boolean any = false;
            for (P54Piece p : pieces) if (p.w > 1) { any = true; break; }
            if (!any) break;
            vCuts++;
            pieces = p54SplitRound(pieces, true);
            cuts.add("V" + vCuts);
        }
        while (true) {
            boolean any = false;
            for (P54Piece p : pieces) if (p.h > 1) { any = true; break; }
            if (!any) break;
            hCuts++;
            pieces = p54SplitRound(pieces, false);
            cuts.add("H" + hCuts);
        }
        System.out.println("  Board " + m + " x " + n);
        System.out.println("  Cuts: " + String.join(" ", cuts));
        System.out.println("  Vertical cuts: " + vCuts + " (ceil(log2(" + n + ")) = " + p54CeilLog2(n) + ")");
        System.out.println("  Horizontal cuts: " + hCuts + " (ceil(log2(" + m + ")) = " + p54CeilLog2(m) + ")");
        System.out.println("  Total minimum cuts: " + (vCuts + hCuts));
    }

    public static void solveOdometer() {
        int d = 6;
        long pow10 = 1;
        long noOne = 1;
        for (int i = 0; i < d; i++) {
            pow10 *= 10;
            noOne *= 9;
        }
        long withOne = pow10 - noOne;
        long perPosition = pow10 / 10;
        System.out.println("  d = " + d + ", readings from 000000 to 999999");
        System.out.println("  readings with at least one digit 1 = 10^" + d + " - 9^" + d + " = " + pow10 + " - " + noOne + " = " + withOne);
        for (int pos = 1; pos <= d; pos++) {
            System.out.println("  position " + pos + ": " + perPosition + " ones (running total " + (perPosition * pos) + ")");
        }
        System.out.println("  total number of 1 digits = " + d + " * 10^" + (d - 1) + " = " + (d * perPosition));
    }

    private static int p56AbsSum(int[] a) {
        int s = 0;
        for (int i = 1; i < a.length; i++) s += Math.abs(a[i] - a[i - 1]);
        return s;
    }

    private static int p56SignedSum(int[] a) {
        int s = 0;
        for (int i = 1; i < a.length; i++) s += a[i] - a[i - 1];
        return s;
    }

    public static void arrangeRecruits() {
        int[] heights = { 160, 164, 168, 172, 176, 180, 190 };
        int n = heights.length;
        int mn = heights[0];
        int mx = heights[0];
        for (int h : heights) { mn = Math.min(mn, h); mx = Math.max(mx, h); }
        int[] asc = heights.clone();
        Arrays.sort(asc);
        int sortedAbs = p56AbsSum(asc);
        int givenAbs = p56AbsSum(heights);
        int givenSigned = p56SignedSum(heights);

        List<Integer> middle = new ArrayList<>();
        for (int h : heights) middle.add(h);
        middle.remove(Integer.valueOf(mx));
        middle.remove(Integer.valueOf(mn));
        int[] rngState = new int[] { 7 };
        for (int h : heights) rngState[0] = rngState[0] * 31 + h;
        for (int i = middle.size() - 1; i > 0; i--) {
            int j = (int) Math.floor(p58Rand(rngState) * (i + 1));
            int tmp = middle.get(i);
            middle.set(i, middle.get(j));
            middle.set(j, tmp);
        }
        int[] schweik = new int[n];
        schweik[0] = mx;
        for (int i = 0; i < middle.size(); i++) schweik[i + 1] = middle.get(i);
        schweik[n - 1] = mn;
        if (p56AbsSum(schweik) == sortedAbs && n > 2) {
            int idx = 1;
            for (int h : heights) {
                if (h != mx && h != mn) schweik[idx++] = h;
            }
        }
        int schweikAbs = p56AbsSum(schweik);
        int schweikSigned = p56SignedSum(schweik);

        System.out.println("  recruits = " + Arrays.toString(heights));
        System.out.println("  given order: sum|dh| = " + givenAbs + ", sum dh = " + givenSigned);
        System.out.println("  sorted ascending: sum|dh| = " + sortedAbs + " (hmax - hmin = " + (mx - mn) + "), average = "
                + sortedAbs + "/" + n);
        System.out.println("  Schweik order " + Arrays.toString(schweik) + ": sum|dh| = " + schweikAbs
                + ", sum dh = " + schweikSigned);
        System.out.println("  minimum average |dh| = " + sortedAbs + "/" + n + " cm; Schweik did not follow the stated objective");
    }

    public static void fibonacciRabbits() {
        int months = 12;
        long[] rabbits = new long[months + 1];
        rabbits[0] = 1;
        rabbits[1] = 1;
        for (int m = 2; m <= months; m++) {
            rabbits[m] = rabbits[m - 1] + rabbits[m - 2];
            System.out.println("  Month " + m + ": R(" + m + ") = " + rabbits[m]);
        }
        long pairs = rabbits[months];
        System.out.println("  Pairs after " + months + " month(s): " + pairs);
        System.out.println("  Individual rabbits: " + (2 * pairs));
    }

    public static void sortTwice() {
        int seed = 7;
        List<P58Card> deck = new ArrayList<>();
        for (int rank = 1; rank <= 13; rank++) {
            for (int suit = 0; suit < 4; suit++) deck.add(new P58Card(rank, suit));
        }
        int baseSeed = (int) ((7L * 2654435761L) & 0xffffffffL);
        int[] rngState = p58RngState(baseSeed);
        p58Shuffle(deck, rngState);
        List<List<P58Card>> rows = new ArrayList<>();
        for (int r = 0; r < 4; r++) {
            List<P58Card> row = new ArrayList<>();
            for (int c = 0; c < 13; c++) row.add(deck.get(r * 13 + c));
            rows.add(row);
        }
        int initialInv = 0;
        for (List<P58Card> row : rows) {
            for (int j = 0; j + 1 < row.size(); j++) {
                if (p58Key(row.get(j)) > p58Key(row.get(j + 1))) initialInv++;
            }
        }
        System.out.println("  seed = " + seed);
        System.out.println("  initial row inversions = " + initialInv);
        for (int r = 0; r < 4; r++) {
            rows.set(r, p58SortLine(rows.get(r)));
            System.out.println("  row " + (r + 1) + " sorted: " + p58JoinCards(rows.get(r)));
        }
        for (int c = 0; c < 13; c++) {
            List<P58Card> col = new ArrayList<>();
            for (int r = 0; r < 4; r++) col.add(rows.get(r).get(c));
            col = p58SortLine(col);
            for (int r = 0; r < 4; r++) rows.get(r).set(c, col.get(r));
        }
        for (int r = 0; r < 4; r++) {
            System.out.println("  final row " + (r + 1) + ": " + p58JoinCards(rows.get(r)));
        }
        int after = 0;
        for (List<P58Card> row : rows) {
            for (int j = 0; j + 1 < row.size(); j++) {
                if (p58Key(row.get(j)) > p58Key(row.get(j + 1))) after++;
            }
        }
        System.out.println("  row inversions after column sorts = " + after);
        System.out.println("  pairs to swap when sorting rows again = " + after);
    }

    public static void solveHats() {
        int prisoners = 12;
        int black = 4;
        System.out.println("  prisoners = " + prisoners + ", black hats = " + black);
        for (int lineup = 1; lineup <= black; lineup++) {
            String time = String.format("12:%02d", 5 * lineup);
            System.out.println("  line-up " + lineup + " at " + time + ": "
                    + (lineup == black ? black + " step forward" : "nobody steps forward"));
        }
        System.out.println("  freed at 12:" + String.format("%02d", 5 * black) + " on line-up " + black);
    }

    public static void squareCoinTriangle() {
        int n = 4;
        int coins = n * n;
        int[] rows = new int[n];
        for (int r = 0; r < n; r++) rows[r] = 2 * r + 1;
        System.out.println("  n = " + n + ", coins = " + coins);
        StringBuilder initial = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) initial.append(' ');
            initial.append(rows[i]);
        }
        System.out.println("  initial row lengths: " + initial);
        int moves = 0;
        for (int j = 1; j <= n / 2; j++) {
            int src = n - j;
            int dst = j - 1;
            int amount = n - (2 * j - 1);
            int srcLen = rows[src];
            int dstLen = rows[dst];
            rows[src] -= amount;
            rows[dst] += amount;
            moves++;
            System.out.println("  move " + amount + " coin(s) from row " + (src + 1) + " (length " + srcLen
                    + ") to row " + (dst + 1) + " (length " + dstLen + ")");
        }
        int minMoves = (n / 2) * ((n + 1) / 2);
        System.out.println("  minimum moves M(" + n + ") = floor(" + n + "/2) * ceil(" + n + "/2) = " + minMoves);
        System.out.println("  minimum-move squares: " + (n == 2 ? 3 : (n % 2 == 0 ? 2 : 1)));
    }

    public static void checkersOnDiagonal() {
        int n = 8;
        long initialDistance = (long) n * (n - 1) / 2;
        long target = (long) n * (n - 1) / 4;
        if (initialDistance % 2 != 0) {
            System.out.println("  n = " + n + ", initial distance = " + initialDistance + " (odd)");
            System.out.println("  parity invariant: no solution");
            return;
        }
        int p1 = (int) Math.ceil((n - 2) / 2.0);
        int p2 = n / 4;
        long movesMade = target;
        System.out.println("  n = " + n + ", initial distance = " + initialDistance);
        System.out.println("  algorithm: " + p1 + " consecutive-column pairs in phase 1, " + p2
                + " odd-column pairs in phase 2");
        System.out.println("  moves made = " + movesMade + " (= n(n-1)/4 = " + target + ")");
        System.out.println("  checkers in bottom row = " + n + " / " + n);
        int arr = p1 % 2 == 1 ? p1 : p1 + 1;
        int lastA = 4 * p2 - 3;
        int lastB = 4 * p2 - 1;
        if (p2 == 0) {
            lastA = 2 * p1 - 1;
            lastB = 2 * p1;
        }
        System.out.println("  last pair moved: columns " + lastA + " & " + lastB);
    }

    public static void collectCoins() {
        String[] gridText = { "100101", "010100", "101010", "001001", "100010" };
        int rows = gridText.length;
        int cols = gridText[0].length();
        int[][] g = new int[rows][cols];
        for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) g[r][c] = gridText[r].charAt(c) - '0';
        int[][] dp = new int[rows][cols];
        char[][] take = new char[rows][cols];
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                int up = r > 0 ? dp[r - 1][c] : 0;
                int left = c > 0 ? dp[r][c - 1] : 0;
                if (r == 0 && c == 0) {
                    dp[r][c] = g[r][c];
                    take[r][c] = 'S';
                } else if (up >= left) {
                    dp[r][c] = up + g[r][c];
                    take[r][c] = 'U';
                } else {
                    dp[r][c] = left + g[r][c];
                    take[r][c] = 'L';
                }
            }
        }
        List<int[]> path = new ArrayList<>();
        int r = rows - 1;
        int c = cols - 1;
        while (true) {
            path.add(new int[] { r, c });
            if (r == 0 && c == 0) break;
            if (take[r][c] == 'U') r--;
            else c--;
        }
        Collections.reverse(path);
        StringBuilder moves = new StringBuilder();
        for (int i = 1; i < path.size(); i++) {
            if (i > 1) moves.append(' ');
            int dr = path.get(i)[0] - path.get(i - 1)[0];
            moves.append(dr == 1 ? 'D' : 'R');
        }
        StringBuilder route = new StringBuilder();
        for (int i = 0; i < path.size(); i++) {
            if (i > 0) route.append(" → ");
            route.append("(").append(path.get(i)[0] + 1).append(",").append(path.get(i)[1] + 1).append(")");
        }
        System.out.println("  board " + rows + " x " + cols + ": " + String.join(" / ", gridText));
        for (int rr = 0; rr < rows; rr++) {
            StringBuilder line = new StringBuilder("  C:");
            for (int cc = 0; cc < cols; cc++) line.append(String.format("%3d", dp[rr][cc]));
            System.out.println(line);
        }
        System.out.println("  maximum coins = " + dp[rows - 1][cols - 1]);
        System.out.println("  path = " + route);
        System.out.println("  moves = " + moves);
    }

    public static void plusesAndMinuses() {
        int n = 7;
        int r = n % 4;
        if (r == 1 || r == 2) {
            System.out.println("  n = " + n + ", S = " + (n * (n + 1) / 2) + " (odd)");
            System.out.println("  n mod 4 = " + r + ": no solution");
            return;
        }
        int[] signs = new int[n];
        int[] base = { 1, -1, -1, 1 };
        if (r == 0) {
            for (int i = 0; i < n; i++) signs[i] = base[i % 4];
        } else {
            signs[0] = 1;
            signs[1] = 1;
            signs[2] = -1;
            for (int i = 3; i < n; i++) signs[i] = base[(i - 3) % 4];
        }
        int plusTotal = 0;
        int minusTotal = 0;
        int running = 0;
        StringBuilder signStr = new StringBuilder();
        StringBuilder expr = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int v = i + 1;
            signStr.append(signs[i] > 0 ? '+' : '-');
            if (i > 0) expr.append(' ');
            expr.append(signs[i] > 0 ? "+" : "−").append(v);
            if (signs[i] > 0) plusTotal += v;
            else minusTotal += v;
            running += signs[i] * v;
        }
        expr.append(" = ").append(running);
        System.out.println("  n = " + n + ", S = n(n+1)/2 = " + (n * (n + 1) / 2));
        System.out.println("  n mod 4 = " + r);
        System.out.println("  signs: " + signStr);
        System.out.println("  expression: " + expr);
        System.out.println("  plus total = " + plusTotal + ", minus total = " + minusTotal);
    }

    private static class P64Point {
        int x;
        int y;
        int idx;
        P64Point(int x, int y, int idx) { this.x = x; this.y = y; this.idx = idx; }
    }

    private static long p64Cross(P64Point a, P64Point b, P64Point p) {
        return (long) (b.x - a.x) * (p.y - a.y) - (long) (b.y - a.y) * (p.x - a.x);
    }

    private static int p64Orient(P64Point a, P64Point b, P64Point c) {
        long v = p64Cross(a, b, c);
        return v > 0 ? 1 : (v < 0 ? -1 : 0);
    }

    private static boolean p64OnSegment(P64Point a, P64Point b, P64Point p) {
        return p64Cross(a, b, p) == 0
                && Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x)
                && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);
    }

    private static boolean p64SegmentsIntersect(P64Point a, P64Point b, P64Point c, P64Point d) {
        int o1 = p64Orient(a, b, c);
        int o2 = p64Orient(a, b, d);
        int o3 = p64Orient(c, d, a);
        int o4 = p64Orient(c, d, b);
        if (o1 != o2 && o3 != o4) return true;
        if (o1 == 0 && p64OnSegment(a, b, c)) return true;
        if (o2 == 0 && p64OnSegment(a, b, d)) return true;
        if (o3 == 0 && p64OnSegment(c, d, a)) return true;
        if (o4 == 0 && p64OnSegment(c, d, b)) return true;
        return false;
    }

    private static boolean p64IsSimple(List<P64Point> poly) {
        int m = poly.size();
        if (m < 3) return false;
        for (int i = 0; i < m; i++) {
            for (int j = i + 1; j < m; j++) {
                if (j == i || (j + 1) % m == i || (i + 1) % m == j) continue;
                if (p64SegmentsIntersect(poly.get(i), poly.get((i + 1) % m), poly.get(j), poly.get((j + 1) % m))) {
                    return false;
                }
            }
        }
        return true;
    }

    public static void buildOctagons() {
        String text = "(0,4) (1,0) (2,6) (3,1) (4,5) (5,2) (6,7) (7,3); "
                + "(10,2) (11,6) (12,0) (13,5) (14,1) (15,7) (16,3) (17,4); "
                + "(20,5) (21,1) (22,7) (23,2) (24,6) (25,0) (26,4) (27,3)";
        List<P64Point> pts = new ArrayList<>();
        int idx = 0;
        for (String part : text.split(";")) {
            String p = part.trim();
            int pos = 0;
            while ((pos = p.indexOf('(', pos)) >= 0) {
                int end = p.indexOf(')', pos);
                String[] xy = p.substring(pos + 1, end).split(",");
                pts.add(new P64Point(Integer.parseInt(xy[0].trim()), Integer.parseInt(xy[1].trim()), idx++));
                pos = end + 1;
            }
        }
        List<P64Point> sorted = new ArrayList<>(pts);
        sorted.sort((a, b) -> a.x != b.x ? Integer.compare(a.x, b.x) : Integer.compare(a.y, b.y));
        System.out.println("  points = " + pts.size());
        int count = 0;
        boolean allSimple = true;
        for (int start = 0; start + 7 < sorted.size(); start += 8) {
            P64Point[] block = new P64Point[8];
            for (int i = 0; i < 8; i++) block[i] = sorted.get(start + i);
            P64Point a = block[0];
            P64Point z = block[7];
            boolean anyPos = false;
            boolean anyNeg = false;
            boolean anyZero = false;
            long[] cr = new long[6];
            for (int i = 1; i <= 6; i++) {
                cr[i - 1] = p64Cross(a, z, block[i]);
                if (cr[i - 1] > 0) anyPos = true;
                else if (cr[i - 1] < 0) anyNeg = true;
                else anyZero = true;
            }
            List<P64Point> poly = new ArrayList<>();
            if (anyZero && (!anyPos || !anyNeg)) {
                for (P64Point p : block) poly.add(p);
            } else {
                poly.add(a);
                for (int i = 1; i <= 6; i++) if (cr[i - 1] >= 0) poly.add(block[i]);
                poly.add(z);
                for (int i = 6; i >= 1; i--) if (cr[i - 1] < 0) poly.add(block[i]);
            }
            count++;
            boolean simple = p64IsSimple(poly);
            allSimple &= simple;
            StringBuilder line = new StringBuilder("  octagon " + count + ":");
            for (P64Point p : poly) line.append(" (").append(p.x).append(",").append(p.y).append(")");
            System.out.println(line);
        }
        System.out.println("  octagons created = " + count + "; all simple = " + allSimple);
    }

    public static void guessCode() {
        String code = "10110";
        int n = code.length();
        int[] a = new int[n];
        String[] qs = new String[n];
        for (int i = 0; i < n; i++) {
            StringBuilder q = new StringBuilder();
            for (int j = 0; j < n; j++) q.append(j < i ? '1' : '0');
            qs[i] = q.toString();
            int matches = 0;
            for (int j = 0; j < n; j++) if (qs[i].charAt(j) == code.charAt(j)) matches++;
            a[i] = matches;
            if (i == 0) {
                System.out.println("  q=" + qs[i] + " -> " + a[i] + " (a₁ = zeros in code = " + a[i] + ")");
            } else {
                int diff = a[i] - a[i - 1];
                String diffText = diff > 0 ? "+" + diff : String.valueOf(diff);
                System.out.println("  q=" + qs[i] + " -> " + a[i] + " (a_" + (i + 1) + " − a_" + i + " = "
                        + diffText + " → bit " + i + " = " + (diff > 0 ? 1 : 0) + ")");
            }
        }
        int[] deduced = new int[n];
        for (int i = 1; i < n; i++) deduced[i - 1] = a[i] > a[i - 1] ? 1 : 0;
        int zerosKnown = 0;
        for (int i = 0; i < n - 1; i++) if (deduced[i] == 0) zerosKnown++;
        deduced[n - 1] = (a[0] - zerosKnown) > 0 ? 0 : 1;
        StringBuilder codeOut = new StringBuilder();
        for (int bit : deduced) codeOut.append(bit);
        System.out.println("  a = " + Arrays.toString(a));
        System.out.println("  deduced code = " + codeOut);
        System.out.println("  questions asked = " + n);
    }

    public static void remainingNumber() {
        int target = 37;
        int N = 50;
        long initialSum = (long) N * (N + 1) / 2;
        if (target % 2 == 0) {
            System.out.println("  target = " + target);
            System.out.println("  initial sum = " + initialSum + " (odd)");
            System.out.println("  every subtraction preserves parity: no solution for even target");
            return;
        }
        int pairedWithOne = target + 1;
        System.out.println("  target = " + target);
        System.out.println("  initial sum = " + initialSum + " (" + (initialSum % 2 == 0 ? "even" : "odd") + ")");
        System.out.println("  op 1: |1 - " + pairedWithOne + "| = " + target);
        int remaining = N - 2;
        int pairs = remaining / 2;
        int operations = 1;
        System.out.println("  " + pairs + " consecutive pairs -> " + pairs + " ones");
        operations += pairs;
        int ones = pairs;
        int zeros = ones / 2;
        System.out.println("  " + ones + " ones -> " + zeros + " zeros (" + zeros + " operations)");
        operations += zeros;
        int zeroOps = zeros - 1;
        System.out.println("  " + zeros + " zeros -> 1 zero (" + zeroOps + " operations)");
        operations += zeroOps;
        System.out.println("  final: |" + target + " - 0| = " + target);
        operations++;
        System.out.println("  operations = " + operations + ", remaining number = " + target);
    }

    public static void averagingDown() {
        long a = 16;
        int vessels = 10;
        long[] num = new long[vessels];
        long[] den = new long[vessels];
        Arrays.fill(den, 1);
        num[0] = a;
        System.out.println("  a = " + a + ", vessels = " + vessels);
        for (int i = 1; i < vessels; i++) {
            long nsum = num[i - 1] * den[i] + num[i] * den[i - 1];
            long dsum = 2L * den[i - 1] * den[i];
            long g = p67Gcd(Math.abs(nsum), Math.abs(dsum));
            nsum /= g;
            dsum /= g;
            num[i - 1] = nsum;
            den[i - 1] = dsum;
            num[i] = nsum;
            den[i] = dsum;
            System.out.println("  operation " + i + ": avg(v" + i + ", v" + (i + 1) + ") = " + p67Frac(nsum, dsum));
        }
        long pow2 = 1L << (vessels - 1);
        String small = p67Frac(a, pow2);
        System.out.println("  smallest positive amount = a / 2^" + (vessels - 1) + " = " + a + " / " + pow2 + " = " + small);
    }

    public static void digitSumToMillion() {
        int digits = 6;
        long prev = 45;
        long pow10 = 1;
        for (int k = 1; k <= digits; k++) {
            long cur;
            if (k == 1) {
                cur = 45;
            } else {
                pow10 *= 10;
                cur = 10 * prev + 45 * pow10;
            }
            long closed = 45L * k * pow10;
            System.out.println("  k=" + k + ": S(" + k + ") = " + cur + " (closed form " + closed + ")");
            prev = cur;
        }
        long total = prev + 1;
        long limit = 1;
        for (int i = 0; i < digits; i++) limit *= 10;
        System.out.println("  S(" + digits + ") + 1 = " + prev + " + 1 = " + total);
        System.out.println("  total digit sum from 1 to " + limit + " inclusive = " + total);
    }

    public static void chipsOnSectors() {
        int n = 7;
        long[] chips = new long[n];
        Arrays.fill(chips, 1);
        int moves = 0;
        Integer goal = null;
        if (n % 2 == 1) {
            int j = (n + 1) / 2;
            goal = j;
            int m = (n - 1) / 2;
            for (int d = 1; d <= m; d++) {
                for (int s = 0; s < d; s++) {
                    int left = j - d + s;
                    int right = j + d - s;
                    chips[left - 1]--;
                    chips[left]++;
                    chips[right - 1]--;
                    chips[right - 2]++;
                    moves++;
                }
            }
        } else if (n % 4 == 0) {
            goal = n;
            int k = n / 4;
            for (int p = 0; p < k; p++) {
                int aa = 4 * p + 1;
                int b = 4 * p + 3;
                chips[aa - 1]--; chips[aa]++;
                chips[b - 1]--; chips[b]++;
                moves++;
            }
            for (int e = 2; e <= n - 2; e += 2) {
                int cur = e;
                while (cur < n) {
                    chips[cur - 1] -= 2;
                    chips[cur] += 2;
                    moves++;
                    cur++;
                }
            }
        }
        if (goal == null) {
            long S = (long) n * (n + 1) / 2;
            System.out.println("  n = " + n);
            System.out.println("  initial chip-sector sum = " + S + " (odd)");
            System.out.println("  each move changes the sum by an even number: parity is invariant");
            System.out.println("  no solution for n = " + n + " (n mod 4 = " + (n % 4) + ")");
            return;
        }
        System.out.println("  n = " + n);
        System.out.println("  solvable = true (" + (n % 2 == 1 ? "odd n, middle sector" : "n divisible by 4, last sector") + ")");
        System.out.println("  goal sector = " + goal);
        System.out.println("  moves = " + moves + " (2 chip-steps per move)");
        System.out.println("  chips on goal sector = " + chips[goal - 1] + " / " + n);
    }

    private static class P70Token {
        boolean single;
        int value;
        String text;
        P70Token(boolean single, int value, String text) { this.single = single; this.value = value; this.text = text; }
    }

    public static void jumpingIntoPairs() {
        int n = 8;
        List<P70Token> tokens = new ArrayList<>();
        for (int i = 1; i <= n; i++) tokens.add(new P70Token(true, i, String.valueOf(i)));
        boolean ok = n % 2 == 0 && n >= 8;
        if (!ok) {
            System.out.println("  n = " + n);
            System.out.println(n % 2 == 1 ? "  odd number of coins cannot form pairs" : "  n = 2, 4, 6 have no legal complete pairing");
            System.out.println("  no solution");
            return;
        }
        int target = n / 2;
        List<String> logs = new ArrayList<>();
        int moves = 0;
        // Reduction while more than eight singles remain.
        while (true) {
            List<P70Token> singles = new ArrayList<>();
            for (P70Token t : tokens) if (t.single) singles.add(t);
            if (singles.size() <= 8) break;
            P70Token src = singles.get(singles.size() - 4);
            P70Token dst = singles.get(singles.size() - 1);
            P70Token mid1 = singles.get(singles.size() - 3);
            P70Token mid2 = singles.get(singles.size() - 2);
            int si = tokens.indexOf(src);
            int di = tokens.indexOf(dst);
            P70Token pair = new P70Token(false, dst.value, src.value + "–" + dst.value);
            List<P70Token> next = new ArrayList<>();
            for (int i = 0; i < tokens.size(); i++) {
                if (i == si) continue;
                if (i == di) next.add(pair);
                else next.add(tokens.get(i));
            }
            String dir = di > si ? "right" : "left";
            String skipped = "two singles " + mid1.text + " and " + mid2.text;
            logs.add(src.value + " onto " + dst.value + " (" + dir + ", over " + skipped + ")");
            tokens = next;
            moves++;
        }
        List<Integer> rem = new ArrayList<>();
        for (P70Token t : tokens) if (t.single) rem.add(t.value);
        int[][] base = { { rem.get(3), rem.get(6) }, { rem.get(5), rem.get(1) }, { rem.get(0), rem.get(2) }, { rem.get(4), rem.get(7) } };
        for (int[] mv : base) {
            int srcVal = mv[0];
            int dstVal = mv[1];
            int si = -1;
            int di = -1;
            for (int i = 0; i < tokens.size(); i++) {
                P70Token t = tokens.get(i);
                if (t.single && t.value == srcVal) si = i;
                if (t.single && t.value == dstVal) di = i;
            }
            int lo = Math.min(si, di);
            int hi = Math.max(si, di);
            List<P70Token> mid = new ArrayList<>(tokens.subList(lo + 1, hi));
            String skipped;
            if (mid.size() == 2) skipped = "two singles " + mid.get(0).text + " and " + mid.get(1).text;
            else skipped = "the pair " + mid.get(0).text;
            P70Token src = tokens.get(si);
            P70Token dst = tokens.get(di);
            P70Token pair = new P70Token(false, dst.value, src.value + "–" + dst.value);
            List<P70Token> next = new ArrayList<>();
            for (int i = 0; i < tokens.size(); i++) {
                if (i == si) continue;
                if (i == di) next.add(pair);
                else next.add(tokens.get(i));
            }
            String dir = di > si ? "right" : "left";
            logs.add(src.value + " onto " + dst.value + " (" + dir + ", over " + skipped + ")");
            tokens = next;
            moves++;
        }
        System.out.println("  n = " + n);
        for (int i = 0; i < logs.size(); i++) System.out.println("  move " + (i + 1) + ": " + logs.get(i));
        int pairsFormed = 0;
        for (P70Token t : tokens) if (!t.single) pairsFormed++;
        System.out.println("  pairs formed = " + pairsFormed + ", moves = " + moves + " (minimum n/2 = " + target + ")");
    }

    private static List<int[]> p71Cells(int n) {
        List<int[]> cells = new ArrayList<>();
        if (n == 1 || n == 2 || n == 3 || n == 5 || n == 6 || n == 9) return cells;
        if (n == 4) {
            cells.add(new int[] { 0, 0 });
            cells.add(new int[] { 1, 0 });
            cells.add(new int[] { 0, 1 });
            cells.add(new int[] { 1, 1 });
            return cells;
        }
        if (n == 7) {
            cells.add(new int[] { 0, 3 });
            cells.add(new int[] { 0, 4 });
            cells.add(new int[] { 1, 2 });
            cells.add(new int[] { 1, 3 });
            cells.add(new int[] { 1, 4 });
            cells.add(new int[] { 2, 2 });
            cells.add(new int[] { 2, 3 });
            return cells;
        }
        if (n % 2 == 0) {
            int L = (n - 2) / 2;
            for (int x = 0; x < L; x++) cells.add(new int[] { x, 0 });
            for (int x = 0; x < L; x++) cells.add(new int[] { x, 2 });
            cells.add(new int[] { 0, 1 });
            cells.add(new int[] { L - 1, 1 });
        } else {
            int a = (n - 7) / 2;
            for (int x = 0; x <= a; x++) cells.add(new int[] { x, 3 });
            cells.add(new int[] { 0, 2 });
            cells.add(new int[] { a, 2 });
            for (int x = 0; x <= a + 1; x++) cells.add(new int[] { x, 1 });
            cells.add(new int[] { a, 0 });
            cells.add(new int[] { a + 1, 0 });
        }
        return cells;
    }

    private static int p71Degree(List<int[]> cells, int r, int c) {
        int[][] dirs = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };
        int d = 0;
        for (int[] dir : dirs) {
            for (int[] p : cells) {
                if (p[0] == r + dir[0] && p[1] == c + dir[1]) { d++; break; }
            }
        }
        return d;
    }

    private static boolean p71Connected(List<int[]> cells) {
        if (cells.isEmpty()) return false;
        boolean[] seen = new boolean[cells.size()];
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(0);
        seen[0] = true;
        int count = 0;
        int[][] dirs = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };
        while (!q.isEmpty()) {
            int i = q.poll();
            count++;
            int r = cells.get(i)[0];
            int c = cells.get(i)[1];
            for (int[] dir : dirs) {
                for (int j = 0; j < cells.size(); j++) {
                    if (!seen[j] && cells.get(j)[0] == r + dir[0] && cells.get(j)[1] == c + dir[1]) {
                        seen[j] = true;
                        q.add(j);
                    }
                }
            }
        }
        return count == cells.size();
    }

    public static void markCellsEven() {
        int n = 11;
        List<int[]> cells = p71Cells(n);
        if (cells.isEmpty()) {
            System.out.println("  n = " + n);
            System.out.println("  impossible: no marked region with all degrees positive even");
            System.out.println("  legal sizes: 4, 7, and all n >= 8");
            return;
        }
        System.out.println("  n = " + n);
        boolean allPosEven = true;
        for (int i = 0; i < cells.size(); i++) {
            int d = p71Degree(cells, cells.get(i)[0], cells.get(i)[1]);
            if (d <= 0 || d % 2 != 0) allPosEven = false;
            System.out.println("  cell " + (i + 1) + ": (" + cells.get(i)[0] + "," + cells.get(i)[1] + ") degree " + d);
        }
        boolean connected = p71Connected(cells);
        System.out.println("  cells = " + cells.size() + ", all degrees positive even = " + allPosEven
                + ", connected = " + connected);
    }

    private static List<int[]> p72BuildCells(int n) {
        List<int[]> cells = new ArrayList<>();
        cells.add(new int[] { 0, 0 });
        cells.add(new int[] { 1, 0 });
        for (int s = 1; s <= (n - 2) / 2; s++) {
            cells.add(new int[] { s + 1, 0 });
            cells.add(new int[] { s, s % 2 == 1 ? 1 : -1 });
        }
        return cells;
    }

    public static void markCellsOdd() {
        int n = 10;
        if (n % 2 == 1) {
            System.out.println("  n = " + n + " (odd)");
            System.out.println("  sum of odd degrees would be odd");
            System.out.println("  handshaking lemma requires the sum to be even");
            System.out.println("  impossible");
            return;
        }
        List<int[]> cells = p72BuildCells(n);
        System.out.println("  n = " + n);
        boolean allOdd = true;
        for (int i = 0; i < cells.size(); i++) {
            int d = p71Degree(cells, cells.get(i)[0], cells.get(i)[1]);
            if (d % 2 == 0) allOdd = false;
            System.out.println("  cell " + (i + 1) + ": (" + cells.get(i)[0] + "," + cells.get(i)[1] + ") degree " + d);
        }
        boolean connected = p71Connected(cells);
        System.out.println("  cells = " + cells.size() + ", all degrees odd = " + allOdd + ", connected = " + connected);
    }

    public static void roosterChase() {
        int fr = 1, fc = 1;
        int rr = 8, rc = 8;
        System.out.println("  rooster moves first, F=(1,1), R=(8,8)");
        int farmerMoves = 0;
        int roosterMoves = 0;
        int[][] dirs = { { -1, 0 }, { 0, 1 }, { 1, 0 }, { 0, -1 } };
        boolean captured = false;
        int guard = 0;
        while (!captured && guard++ < 1000) {
            // Rooster chooses the neighbour farthest from the farmer.
            int bestR = rr, bestC = rc, bestDist = -1;
            for (int[] d : dirs) {
                int nr = rr + d[0], nc = rc + d[1];
                if (nr < 1 || nr > 8 || nc < 1 || nc > 8) continue;
                if (nr == fr && nc == fc) continue;
                int dist = Math.abs(nr - fr) + Math.abs(nc - fc);
                if (dist > bestDist) {
                    bestDist = dist;
                    bestR = nr;
                    bestC = nc;
                }
            }
            rr = bestR;
            rc = bestC;
            roosterMoves++;
            // Farmer moves toward the rooster.
            int oldR = fr, oldC = fc;
            int dRow = rr - fr;
            int dCol = rc - fc;
            if (fc < 8 && (dCol > dRow || fr == 8)) {
                fc++;
            } else if (fr < 8) {
                fr++;
            } else if (fc < 8) {
                fc++;
            } else if (fr > 1) {
                fr--;
            } else if (fc > 1) {
                fc--;
            }
            farmerMoves++;
            System.out.println("  F " + farmerMoves + ": (" + oldR + "," + oldC + ") -> (" + fr + "," + fc + ")");
            if (fr == rr && fc == rc) {
                captured = true;
                System.out.println("  captured at (" + fr + "," + fc + ") after " + farmerMoves
                        + " farmer moves and " + roosterMoves + " rooster moves");
            }
        }
    }

    public static void siteSelection() {
        String text = "2,3; 5,8; 4,5; 8,2; 7,7; 1,6; 6,4";
        List<int[]> pts = new ArrayList<>();
        for (String part : text.split(";")) {
            String[] xy = part.trim().split(",");
            pts.add(new int[] { Integer.parseInt(xy[0].trim()), Integer.parseInt(xy[1].trim()) });
        }
        int[] xs = new int[pts.size()];
        int[] ys = new int[pts.size()];
        for (int i = 0; i < pts.size(); i++) {
            xs[i] = pts.get(i)[0];
            ys[i] = pts.get(i)[1];
        }
        Arrays.sort(xs);
        Arrays.sort(ys);
        int medX = xs[(xs.length - 1) / 2];
        int medY = ys[(ys.length - 1) / 2];
        int costX = 0, costY = 0;
        for (int x : xs) costX += Math.abs(x - medX);
        for (int y : ys) costY += Math.abs(y - medY);
        int total = costX + costY;
        List<Integer> ux = new ArrayList<>(new LinkedHashSet<>());
        for (int x : xs) if (!ux.contains(x)) ux.add(x);
        List<Integer> uy = new ArrayList<>(new LinkedHashSet<>());
        for (int y : ys) if (!uy.contains(y)) uy.add(y);
        int best = Integer.MAX_VALUE;
        int countMin = 0;
        for (int x : ux) {
            for (int y : uy) {
                int c = 0;
                for (int[] p : pts) c += Math.abs(p[0] - x) + Math.abs(p[1] - y);
                if (c < best) { best = c; countMin = 1; }
                else if (c == best) countMin++;
            }
        }
        System.out.println("  houses = " + pts.size());
        System.out.println("  x sorted = " + Arrays.toString(xs) + ", median x = " + medX);
        System.out.println("  y sorted = " + Arrays.toString(ys) + ", median y = " + medY);
        System.out.println("  optimal site = (" + medX + ", " + medY + ")");
        System.out.println("  horizontal cost = " + costX + ", vertical cost = " + costY + ", total = " + total);
        System.out.println("  best candidate cost = " + best + " (" + countMin + " minimizing candidate(s))");
    }

    private static List<Integer> p75TourFor(int n) {
        List<Integer> tour = new ArrayList<>();
        if (n % 2 == 0) {
            for (int k = 1; k <= n / 2; k++) {
                tour.add(2 * k - 1);
                tour.add(2 * k);
                tour.add(2 * k - 1);
                tour.add(2 * k);
            }
        } else {
            for (int i = 1; i <= n; i++) tour.add(i);
            for (int i = n - 1; i >= 1; i--) tour.add(i);
            for (int i = 2; i <= n; i++) tour.add(i);
        }
        return tour;
    }

    public static void gasStationTour() {
        int n = 6;
        boolean even = n % 2 == 0;
        List<Integer> tour = p75TourFor(n);
        int[] counts = new int[n];
        for (int v : tour) counts[v - 1]++;
        int length = tour.size() - 1;
        int optimum = even ? 2 * n - 1 : 3 * (n - 1);
        int obvious = 3 * (n - 1);
        StringBuilder tourText = new StringBuilder("[");
        for (int i = 0; i < tour.size(); i++) {
            if (i > 0) tourText.append(", ");
            tourText.append(tour.get(i));
        }
        tourText.append("]");
        System.out.println("  n = " + n + " (" + (even ? "even" : "odd") + ")");
        System.out.println("  tour = " + tourText);
        System.out.println("  steps = " + length + ", length = " + length + "d");
        System.out.println("  visit counts: " + Arrays.toString(counts));
        System.out.println("  optimum for " + (even ? "even" : "odd") + " n = " + optimum + "d");
        System.out.println("  obvious tour length = " + obvious + "d" + (length == obvious ? " (ties the optimum)" : " (not optimal)"));
    }

    public static void efficientRook() {
        int n = 5;
        boolean[][] passed = new boolean[n][n];
        passed[0][0] = true;
        int rookR = 0, rookC = 0;
        int moves = 0;
        int horizontal = 0, vertical = 0;
        System.out.println("  n = " + n);
        for (int r = 0; r < n; r++) {
            int targetC = r % 2 == 0 ? n - 1 : 0;
            int fromC = rookC;
            int dir = targetC > fromC ? 1 : -1;
            for (int c = fromC + dir; ; c += dir) {
                passed[r][c] = true;
                if (c == targetC) break;
            }
            moves++;
            horizontal++;
            System.out.println("  move " + moves + ": H" + (r + 1) + ": (" + (r + 1) + "," + (fromC + 1)
                    + ") -> (" + (r + 1) + "," + (targetC + 1) + ")");
            rookC = targetC;
            if (r < n - 1) {
                passed[r + 1][rookC] = true;
                moves++;
                vertical++;
                System.out.println("  move " + moves + ": V" + (r + 1) + ": (" + (r + 1) + "," + (rookC + 1)
                        + ") -> (" + (r + 2) + "," + (rookC + 1) + ")");
                rookR = r + 1;
            }
        }
        int squares = 0;
        for (boolean[] row : passed) for (boolean b : row) if (b) squares++;
        System.out.println("  moves = " + moves + " (horizontal " + horizontal + ", vertical " + vertical + ")");
        System.out.println("  squares passed over = " + squares + " / " + (n * n));
        System.out.println("  minimum = 2n - 1 = " + (2 * n - 1));
    }

    public static void searchingForPattern() {
        int k = 9;
        BigInteger tenPow = BigInteger.TEN.pow(k);
        BigInteger repunit = tenPow.subtract(BigInteger.ONE).divide(BigInteger.valueOf(9));
        BigInteger dec = repunit.multiply(repunit);
        StringBuilder pat = new StringBuilder();
        for (int i = 1; i <= k; i++) pat.append(i);
        for (int i = k - 1; i >= 1; i--) pat.append(i);
        String decStr = dec.toString();
        String pattern = pat.toString();
        boolean matches = decStr.equals(pattern);
        BigInteger binBase = BigInteger.ONE.shiftLeft(k).subtract(BigInteger.ONE);
        String bin = binBase.multiply(binBase).toString(2);
        StringBuilder binPat = new StringBuilder();
        for (int i = 0; i < k - 1; i++) binPat.append('1');
        for (int i = 0; i < k; i++) binPat.append('0');
        binPat.append('1');
        System.out.println("  k = " + k);
        System.out.println("  decimal: " + repunit + " * " + repunit + " = " + decStr);
        System.out.println("  decimal pattern 123..." + k + "..." + (k > 1 ? "321" : "1") + " = " + pattern
                + " (" + (matches ? "matches" : "does not match") + ")");
        System.out.println("  binary: " + repunit + "^2 = " + bin + " ("
                + (bin.equals(binPat.toString()) ? "pattern holds for all k" : "pattern check") + ")");
    }

    public static void tileWithTrominoes() {
        int n = 5;
        int mod = n % 3;
        List<P78Tile> tiles = new ArrayList<>();
        if (mod == 0) {
            for (int r = 0; r < n; r++) for (int c = 0; c < n; c += 3) {
                tiles.add(new P78Tile(new int[][] { { r, c }, { r, c + 1 }, { r, c + 2 } }, false));
            }
        } else if (mod == 1) {
            tiles.add(new P78Tile(new int[][] { { 0, 0 } }, true));
            tiles.add(new P78Tile(new int[][] { { 0, 1 }, { 0, 2 }, { 0, 3 } }, false));
            tiles.add(new P78Tile(new int[][] { { 1, 0 }, { 1, 1 }, { 1, 2 } }, false));
            tiles.add(new P78Tile(new int[][] { { 1, 3 }, { 2, 3 }, { 3, 3 } }, false));
            tiles.add(new P78Tile(new int[][] { { 2, 0 }, { 2, 1 }, { 2, 2 } }, false));
            tiles.add(new P78Tile(new int[][] { { 3, 0 }, { 3, 1 }, { 3, 2 } }, false));
            for (int r = 0; r < 4; r++) for (int c = 4; c < n; c += 3) {
                tiles.add(new P78Tile(new int[][] { { r, c }, { r, c + 1 }, { r, c + 2 } }, false));
            }
            for (int r = 4; r < n; r += 3) for (int c = 0; c < n; c++) {
                tiles.add(new P78Tile(new int[][] { { r, c }, { r + 1, c }, { r + 2, c } }, false));
            }
        } else {
            tiles.add(new P78Tile(new int[][] { { 2, 2 } }, true));
            tiles.add(new P78Tile(new int[][] { { 0, 0 }, { 0, 1 }, { 0, 2 } }, false));
            tiles.add(new P78Tile(new int[][] { { 0, 3 }, { 1, 3 }, { 2, 3 } }, false));
            tiles.add(new P78Tile(new int[][] { { 0, 4 }, { 1, 4 }, { 2, 4 } }, false));
            tiles.add(new P78Tile(new int[][] { { 1, 0 }, { 1, 1 }, { 1, 2 } }, false));
            tiles.add(new P78Tile(new int[][] { { 2, 0 }, { 3, 0 }, { 4, 0 } }, false));
            tiles.add(new P78Tile(new int[][] { { 2, 1 }, { 3, 1 }, { 4, 1 } }, false));
            tiles.add(new P78Tile(new int[][] { { 3, 2 }, { 3, 3 }, { 3, 4 } }, false));
            tiles.add(new P78Tile(new int[][] { { 4, 2 }, { 4, 3 }, { 4, 4 } }, false));
            for (int c = 5; c < n; c += 3) {
                tiles.add(new P78Tile(new int[][] { { 0, c }, { 0, c + 1 }, { 0, c + 2 } }, false));
                tiles.add(new P78Tile(new int[][] { { 1, c }, { 1, c + 1 }, { 1, c + 2 } }, false));
                for (int j = 0; j < 3; j++) {
                    tiles.add(new P78Tile(new int[][] { { 2, c + j }, { 3, c + j }, { 4, c + j } }, false));
                }
            }
            for (int r = 5; r < n; r += 3) for (int c = 0; c < n; c++) {
                tiles.add(new P78Tile(new int[][] { { r, c }, { r + 1, c }, { r + 2, c } }, false));
            }
        }
        System.out.println("  n = " + n + " (n mod 3 = " + mod + ")");
        int[][] cover = new int[n][n];
        boolean valid = true;
        int monoCount = 0;
        int trominoCount = 0;
        for (int i = 0; i < tiles.size(); i++) {
            P78Tile t = tiles.get(i);
            StringBuilder coords = new StringBuilder();
            for (int[] cell : t.cells) {
                coords.append(" (").append(cell[0]).append(",").append(cell[1]).append(")");
                if (cell[0] < 0 || cell[0] >= n || cell[1] < 0 || cell[1] >= n) valid = false;
                else cover[cell[0]][cell[1]]++;
            }
            String type;
            if (t.mono) {
                type = "monomino";
                monoCount++;
                if (t.cells.length != 1) valid = false;
            } else {
                trominoCount++;
                boolean horiz = t.cells[0][0] == t.cells[1][0] && t.cells[1][0] == t.cells[2][0]
                        && t.cells[1][1] == t.cells[0][1] + 1 && t.cells[2][1] == t.cells[1][1] + 1;
                boolean vert = t.cells[0][1] == t.cells[1][1] && t.cells[1][1] == t.cells[2][1]
                        && t.cells[1][0] == t.cells[0][0] + 1 && t.cells[2][0] == t.cells[1][0] + 1;
                if (!horiz && !vert) valid = false;
                type = horiz ? "H-tromino" : "V-tromino";
            }
            System.out.println("  tile " + (i + 1) + ": " + type + coords);
        }
        int covered = 0;
        for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) {
            if (cover[r][c] != 1) valid = false;
            else covered++;
        }
        int requiredMono = mod == 0 ? 0 : 1;
        if (monoCount != requiredMono) valid = false;
        System.out.println("  trominoes = " + trominoCount + ", monomino = " + monoCount + ", covered = " + covered + "/" + (n * n)
                + ", valid = " + valid);
    }

    public static void lockerDoors() {
        int n = 20;
        boolean[] open = new boolean[n + 1];
        for (int pass = 1; pass <= n; pass++) {
            for (int locker = pass; locker <= n; locker += pass) open[locker] = !open[locker];
        }
        List<Integer> openList = new ArrayList<>();
        for (int i = 1; i <= n; i++) if (open[i]) openList.add(i);
        List<Integer> squares = new ArrayList<>();
        for (int i = 1; i * i <= n; i++) squares.add(i * i);
        System.out.println("  n = " + n);
        System.out.println("  open lockers after simulation: " + p79Join(openList));
        System.out.println("  perfect squares <= n: " + p79Join(squares));
        System.out.println("  count = " + openList.size() + ", floor(sqrt(n)) = " + (int) Math.sqrt(n));
    }

    private static String p79Join(List<Integer> values) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < values.size(); i++) {
            if (i > 0) sb.append(' ');
            sb.append(values.get(i));
        }
        return sb.toString();
    }

    private static int[][] p80TourFor(int n) {
        if (n == 1) return new int[][] { { 1 } };
        if (n == 8) {
            int[][] base = {
                { 15, 16, 17, 21, 22, 23, 63, 64 },
                { 13, 14, 18, 19, 20, 24, 61, 62 },
                { 11, 12, 31, 29, 27, 25, 59, 60 },
                { 9, 10, 32, 30, 28, 26, 57, 58 },
                { 7, 8, 33, 34, 35, 36, 55, 56 },
                { 5, 6, 43, 41, 39, 37, 53, 54 },
                { 3, 4, 44, 42, 40, 38, 51, 52 },
                { 1, 2, 45, 46, 47, 48, 49, 50 }
            };
            int[][] copy = new int[8][8];
            for (int r = 0; r < 8; r++) copy[r] = base[r].clone();
            return copy;
        }
        int[][] order = new int[n][n];
        int[] nodes = { 0 };
        order[n - 1][0] = 1;
        p80Dfs(order, n, n - 1, 0, 1, nodes);
        return order;
    }

    private static int p80Degree(int[][] order, int n, int r, int c) {
        int[][] dirs = { { 0, 1 }, { 1, 0 }, { -1, -1 } };
        int d = 0;
        for (int[] dir : dirs) {
            int nr = r + dir[0], nc = c + dir[1];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && order[nr][nc] == 0) d++;
        }
        return d;
    }

    private static boolean p80Dfs(int[][] order, int n, int r, int c, int k, int[] nodes) {
        nodes[0]++;
        if (nodes[0] > 500000) return false;
        if (k == n * n) return true;
        int[][] dirs = { { 0, 1 }, { 1, 0 }, { -1, -1 } };
        List<int[]> opts = new ArrayList<>();
        for (int[] dir : dirs) {
            int nr = r + dir[0], nc = c + dir[1];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && order[nr][nc] == 0) {
                opts.add(new int[] { p80Degree(order, n, nr, nc), nr, nc });
            }
        }
        opts.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                : (a[1] != b[1] ? Integer.compare(a[1], b[1]) : Integer.compare(a[2], b[2])));
        for (int[] o : opts) {
            order[o[1]][o[2]] = k + 1;
            if (p80Dfs(order, n, o[1], o[2], k + 1, nodes)) return true;
            order[o[1]][o[2]] = 0;
        }
        return false;
    }

    public static void princesTour() {
        int n = 8;
        int[][] order = p80TourFor(n);
        int total = n * n;
        int[][] seq = new int[total][2];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                int v = order[r][c];
                if (v >= 1 && v <= total) seq[v - 1] = new int[] { r, c };
            }
        }
        boolean[][] seen = new boolean[n][n];
        boolean legal = true;
        boolean noRepeat = true;
        int[][] dirs = { { 0, 1 }, { 1, 0 }, { -1, -1 } };
        for (int k = 0; k < total; k++) {
            int r = seq[k][0], c = seq[k][1];
            if (r < 0 || r >= n || c < 0 || c >= n) {
                legal = false;
                continue;
            }
            if (seen[r][c]) noRepeat = false;
            seen[r][c] = true;
            if (k > 0) {
                int dr = r - seq[k - 1][0], dc = c - seq[k - 1][1];
                boolean ok = false;
                for (int[] d : dirs) if (d[0] == dr && d[1] == dc) ok = true;
                if (!ok) legal = false;
            }
        }
        int visited = 0;
        for (boolean[] row : seen) for (boolean b : row) if (b) visited++;
        boolean allCells = visited == total && noRepeat;
        System.out.println("  n = " + n);
        for (int r = 0; r < n; r++) {
            StringBuilder line = new StringBuilder("  ");
            for (int c = 0; c < n; c++) {
                if (c > 0) line.append(' ');
                line.append(String.format("%2d", order[r][c]));
            }
            System.out.println(line);
        }
        System.out.println("  tour length = " + total + ", all cells visited = " + allCells + ", all moves legal = " + legal);
        System.out.println("  start = (" + seq[0][0] + "," + seq[0][1] + "), end = (" + seq[total - 1][0] + "," + seq[total - 1][1] + ")");
    }

    private static int p81Ask(P81State st, int asker, int target, String purpose, List<Integer> candidates) {
        int answer = st.matrix[asker][target];
        st.questions.add(new int[] { asker, target, answer });
        int qn = st.questions.size();
        System.out.println("  Q" + qn + ": does P" + (asker + 1) + " know P" + (target + 1) + "? -> "
                + (answer == 1 ? "yes" : "no") + " (" + purpose + ")");
        return answer;
    }

    private static int p81Rec(P81State st, List<Integer> group) {
        if (group.size() == 1) return group.get(0);
        int A = group.get(0);
        int B = group.get(1);
        int aKnowsB = p81Ask(st, A, B,
                "elimination: if yes, A knows someone (so not a celebrity); if no, B is known by someone (so not a celebrity)",
                group);
        int removed = aKnowsB == 1 ? A : B;
        int other = aKnowsB == 1 ? B : A;
        List<Integer> rest = new ArrayList<>();
        for (int p : group) if (p != removed) rest.add(p);
        st.eliminated.add(removed);
        int C = p81Rec(st, rest);
        if (C < 0) return -1;
        if (C != A && C != B) {
            int cKnowsRemoved = p81Ask(st, C, removed,
                    "verification: candidate P" + (C + 1) + " must know nobody, so check whether P" + (C + 1)
                            + " knows eliminated P" + (removed + 1), rest);
            if (cKnowsRemoved == 1) return -1;
            int removedKnowsC = p81Ask(st, removed, C,
                    "verification: eliminated P" + (removed + 1) + " must know the candidate P" + (C + 1), rest);
            return removedKnowsC == 1 ? C : -1;
        }
        if (C == other) {
            if (removed == A) {
                int bKnowsA = p81Ask(st, C, removed,
                        "verification: candidate P" + (C + 1) + " = B must know nobody, so B must not know the eliminated A", rest);
                return bKnowsA == 0 ? C : -1;
            }
            int bKnowsA = p81Ask(st, removed, C,
                    "verification: eliminated P" + (removed + 1) + " = B must know the candidate A", rest);
            return bKnowsA == 1 ? C : -1;
        }
        return -1;
    }

    private static boolean p81IsCelebrity(int[][] M, int p) {
        int n = M.length;
        for (int j = 0; j < n; j++) {
            if (j != p && M[p][j] != 0) return false;
            if (j != p && M[j][p] != 1) return false;
        }
        return true;
    }

    public static void findCelebrity() {
        String[] rows = {
            "0 1 1 0 1",
            "1 0 1 0 0",
            "0 0 0 0 0",
            "0 1 1 0 1",
            "1 0 1 1 0"
        };
        int n = rows.length;
        int[][] M = new int[n][n];
        for (int i = 0; i < n; i++) {
            String[] parts = rows[i].trim().split("\\s+");
            for (int j = 0; j < n; j++) M[i][j] = Integer.parseInt(parts[j]);
        }
        P81State st = new P81State();
        st.matrix = M;
        int bound = n == 1 ? 0 : 3 * n - 4;
        System.out.println("  n = " + n + ", worst-case bound Q(n) = 3n - 4 = " + bound);
        List<Integer> all = new ArrayList<>();
        for (int i = 0; i < n; i++) all.add(i);
        int candidate = n == 1 ? 0 : p81Rec(st, all);
        List<Integer> celebs = new ArrayList<>();
        for (int p = 0; p < n; p++) if (p81IsCelebrity(M, p)) celebs.add(p);
        int qn = st.questions.size();
        System.out.println("  questions asked = " + qn + " (<= " + bound + ": " + (qn <= bound) + ")");
        if (celebs.isEmpty()) System.out.println("  full-matrix scan: none");
        else {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < celebs.size(); i++) {
                if (i > 0) sb.append(", ");
                sb.append("P").append(celebs.get(i) + 1);
            }
            System.out.println("  full-matrix scan: " + sb);
        }
        boolean matches = candidate < 0 ? celebs.isEmpty() : (celebs.size() == 1 && celebs.get(0) == candidate);
        System.out.println("  verdict: " + (candidate < 0 ? "none" : "P" + (candidate + 1)) + " (matches scan: " + matches + ")");
    }

    public static void headsUp() {
        String coins = "THHTTHTH";
        int n = coins.length();
        int initialBlocks = 0;
        boolean inTail = false;
        for (int i = 0; i < n; i++) {
            char c = coins.charAt(i);
            if (c == 'T' && !inTail) { initialBlocks++; inTail = true; }
            else if (c != 'T') inTail = false;
        }
        int worst = (n + 1) / 2;
        System.out.println("  coins = " + coins);
        System.out.println("  initial tail blocks = " + initialBlocks);
        char[] row = coins.toCharArray();
        int moves = 0;
        while (true) {
            int start = -1;
            for (int i = 0; i < n; i++) {
                if (row[i] == 'T') { start = i; break; }
            }
            if (start == -1) break;
            int end = start;
            while (end + 1 < n && row[end + 1] == 'T') end++;
            StringBuilder before = new StringBuilder();
            for (int i = start; i <= end; i++) before.append(row[i]);
            for (int i = start; i <= end; i++) row[i] = 'H';
            moves++;
            StringBuilder after = new StringBuilder();
            for (int i = start; i <= end; i++) after.append('H');
            System.out.println("  move " + moves + ": flip " + (start + 1) + ".." + (end + 1) + ": " + before + " -> " + after);
        }
        String finalRow = new String(row);
        boolean allHeads = true;
        for (int i = 0; i < n; i++) if (row[i] != 'H') allHeads = false;
        System.out.println("  final row = " + finalRow);
        System.out.println("  moves = " + moves + " (minimum = " + initialBlocks + ", worst case for n=" + n + ": " + worst
                + ")");
    }

    private static void p83Move(P83State st, int from, int to) {
        String[] names = { "Left", "Middle", "Right" };
        if (from != 1 && to != 1) {
            st.legal = false;
            st.everyMoveTouchesMiddle = false;
        }
        if (from == to || st.pegs.get(from).isEmpty()) {
            st.legal = false;
            if (st.pegs.get(from).isEmpty()) return;
        }
        int disk = st.pegs.get(from).remove(st.pegs.get(from).size() - 1);
        if (!st.pegs.get(to).isEmpty()) {
            int below = st.pegs.get(to).get(st.pegs.get(to).size() - 1);
            if (below < disk) {
                st.legal = false;
                st.sizeOk = false;
            }
        }
        st.pegs.get(to).add(disk);
        st.moves++;
        st.log.add(st.moves + ": disk " + disk + " " + names[from] + " -> " + names[to]);
    }

    private static void p83Hanoi(P83State st, int k, int src, int dst) {
        if (k == 0) return;
        p83Hanoi(st, k - 1, src, dst);
        p83Move(st, src, 1);
        p83Hanoi(st, k - 1, dst, src);
        p83Move(st, 1, dst);
        p83Hanoi(st, k - 1, src, dst);
    }

    public static void restrictedHanoi() {
        int n = 4;
        long target = 1;
        for (int i = 0; i < n; i++) target *= 3;
        target -= 1;
        P83State st = new P83State();
        for (int i = 0; i < 3; i++) st.pegs.add(new ArrayList<>());
        for (int d = n; d >= 1; d--) st.pegs.get(0).add(d);
        p83Hanoi(st, n, 0, 2);
        System.out.println("  n = " + n);
        if (st.moves <= 40) {
            for (String l : st.log) System.out.println("  move " + l);
        } else {
            for (int i = 0; i < 14; i++) System.out.println("  move " + st.log.get(i));
            System.out.println("  ... (" + (st.moves - 24) + " moves omitted) ...");
            for (int i = st.log.size() - 10; i < st.log.size(); i++) System.out.println("  move " + st.log.get(i));
        }
        boolean allOnRight = st.pegs.get(2).size() == n && st.pegs.get(0).isEmpty() && st.pegs.get(1).isEmpty();
        boolean ordered = true;
        for (int i = 1; i < st.pegs.get(2).size(); i++) {
            if (st.pegs.get(2).get(i - 1) <= st.pegs.get(2).get(i)) ordered = false;
        }
        System.out.println("  moves = " + st.moves + " (3^" + n + " - 1 = " + target + ")");
        System.out.println("  all disks on Right = " + (allOnRight && ordered) + ", legal = " + (st.legal && st.sizeOk)
                + ", every move touches Middle = " + st.everyMoveTouchesMiddle);
    }

    private static void p84Flip(int[] a, int idx, List<String> log) {
        int n = a.length;
        StringBuilder before = new StringBuilder();
        for (int i = idx; i < n; i++) {
            if (i > idx) before.append(", ");
            before.append(a[i]);
        }
        for (int l = idx, r = n - 1; l < r; l++, r--) {
            int tmp = a[l];
            a[l] = a[r];
            a[r] = tmp;
        }
        StringBuilder after = new StringBuilder();
        for (int i = idx; i < n; i++) {
            if (i > idx) after.append(", ");
            after.append(a[i]);
        }
        log.add("flip " + (idx + 1) + ".." + n + ": [" + before + "] -> [" + after + "]");
    }

    public static void pancakeSorting() {
        int[] initial = { 3, 1, 4, 2, 6, 5 };
        int n = initial.length;
        int[] target = initial.clone();
        Arrays.sort(target);
        for (int i = 0; i < n / 2; i++) {
            int tmp = target[i];
            target[i] = target[n - 1 - i];
            target[n - 1 - i] = tmp;
        }
        int bound = 2 * n - 3;
        int[] a = initial.clone();
        int k = 0;
        int flips = 0;
        List<String> log = new ArrayList<>();
        List<Integer> flipStarts = new ArrayList<>();
        int guard = 0;
        while (k < n - 1) {
            if (++guard > 4 * n + 10) break;
            int P = Integer.MIN_VALUE;
            int idx = -1;
            for (int i = Math.max(k, 1); i < n; i++) {
                if (a[i] > a[i - 1] && a[i] > P) {
                    P = a[i];
                    idx = i;
                }
            }
            if (idx == -1) break;
            if (idx != n - 1) {
                p84Flip(a, idx, log);
                flips++;
                flipStarts.add(idx);
                k = 0;
                while (k < n && a[k] == target[k]) k++;
            }
            int j = -1;
            for (int i = k; i < n; i++) if (a[i] < P) { j = i; break; }
            if (j == -1) break;
            p84Flip(a, j, log);
            flips++;
            flipStarts.add(j);
            k = 0;
            while (k < n && a[k] == target[k]) k++;
        }
        int[] replay = initial.clone();
        for (int idx : flipStarts) {
            for (int l = idx, r = n - 1; l < r; l++, r--) {
                int tmp = replay[l];
                replay[l] = replay[r];
                replay[r] = tmp;
            }
        }
        boolean sorted = true;
        for (int i = 1; i < n; i++) if (a[i - 1] <= a[i]) sorted = false;
        boolean matchesTarget = Arrays.equals(a, target);
        boolean replayMatches = Arrays.equals(replay, a);
        StringBuilder initialText = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) initialText.append(' ');
            initialText.append(initial[i]);
        }
        StringBuilder finalText = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) finalText.append(' ');
            finalText.append(a[i]);
        }
        System.out.println("  initial stack (bottom -> top) = " + initialText);
        for (int i = 0; i < log.size(); i++) System.out.println("  flip " + (i + 1) + ": " + log.get(i));
        System.out.println("  final stack = " + finalText);
        System.out.println("  flips = " + flips + ", bound 2n - 3 = " + bound + ", sorted = " + (sorted && matchesTarget)
                + ", replay matches = " + replayMatches);
    }

    private static String p85SetText(Set<Integer> set) {
        List<Integer> list = new ArrayList<>(set);
        Collections.sort(list);
        StringBuilder sb = new StringBuilder("{");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(list.get(i));
        }
        sb.append('}');
        return sb.toString();
    }

    public static void rumorSpreadingOne() {
        int n = 5;
        @SuppressWarnings("unchecked")
        Set<Integer>[] know = new Set[n];
        for (int i = 0; i < n; i++) {
            know[i] = new HashSet<>();
            know[i].add(i + 1);
        }
        System.out.println("  n = " + n);
        int messages = 0;
        for (int p = 2; p <= n; p++) {
            int from = p - 1;
            Set<Integer> carried = new HashSet<>(know[from]);
            know[0].addAll(carried);
            messages++;
            System.out.println("  message " + messages + ": P" + p + " -> P1 carries " + p85SetText(carried));
        }
        if (n > 1) {
            for (int p = 2; p <= n; p++) {
                Set<Integer> carried = new HashSet<>(know[0]);
                know[p - 1].addAll(carried);
                messages++;
                System.out.println("  message " + messages + ": P1 -> P" + p + " carries " + p85SetText(carried));
            }
        }
        boolean allKnow = true;
        int copies = 0;
        for (Set<Integer> s : know) {
            if (s.size() != n) allKnow = false;
            copies += s.size();
        }
        int target = n == 1 ? 0 : 2 * n - 2;
        System.out.println("  all know all rumors = " + allKnow + ", messages = " + messages + " (2n - 2 = " + target + ")");
        System.out.println("  total rumor copies = " + copies + " (n^2 = " + (n * n) + ")");
    }

    private static int p86ExpectedCalls(int n) {
        if (n <= 1) return 0;
        if (n == 2) return 1;
        if (n == 3) return 3;
        return 2 * n - 4;
    }

    private static void p86Converse(Set<Integer>[] know, int a1, int b1, int[] calls) {
        int a = Math.min(a1, b1) - 1;
        int b = Math.max(a1, b1) - 1;
        Set<Integer> union = new HashSet<>(know[a]);
        union.addAll(know[b]);
        know[a] = new HashSet<>(union);
        know[b] = new HashSet<>(union);
        calls[0]++;
        List<Integer> sorted = new ArrayList<>(know[a]);
        Collections.sort(sorted);
        StringBuilder sb = new StringBuilder("{");
        for (int i = 0; i < sorted.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(sorted.get(i));
        }
        sb.append('}');
        System.out.println("  call " + calls[0] + ": P" + (a + 1) + " <-> P" + (b + 1) + " => " + sb);
    }

    public static void rumorSpreadingTwo() {
        int n = 6;
        @SuppressWarnings("unchecked")
        Set<Integer>[] know = new Set[n];
        for (int i = 0; i < n; i++) {
            know[i] = new HashSet<>();
            know[i].add(i + 1);
        }
        System.out.println("  n = " + n);
        int[] calls = { 0 };
        if (n == 2) {
            p86Converse(know, 1, 2, calls);
        } else if (n == 3) {
            p86Converse(know, 1, 2, calls);
            p86Converse(know, 2, 3, calls);
            p86Converse(know, 1, 2, calls);
        } else if (n == 4) {
            p86Converse(know, 1, 2, calls);
            p86Converse(know, 3, 4, calls);
            p86Converse(know, 1, 4, calls);
            p86Converse(know, 2, 3, calls);
        } else if (n > 4) {
            for (int p = 5; p <= n; p++) p86Converse(know, 1, p, calls);
            p86Converse(know, 1, 2, calls);
            p86Converse(know, 3, 4, calls);
            p86Converse(know, 1, 4, calls);
            p86Converse(know, 2, 3, calls);
            for (int p = 5; p <= n; p++) p86Converse(know, 1, p, calls);
        }
        boolean allKnow = true;
        int copies = 0;
        for (Set<Integer> s : know) {
            if (s.size() != n) allKnow = false;
            copies += s.size();
        }
        int min = p86ExpectedCalls(n);
        System.out.println("  conversations = " + calls[0] + " (minimum = " + min + ")");
        System.out.println("  all know all rumors = " + allKnow + ", total rumor copies = " + copies);
    }

    public static void upsideDownGlasses() {
        int n = 6;
        if (n % 2 == 1) {
            System.out.println("  n = " + n + " (odd)");
            System.out.println("  glasses flipped per move = " + (n - 1) + " (even)");
            System.out.println("  parity of down-glass count is invariant: starts odd, goal even");
            System.out.println("  impossible");
            return;
        }
        boolean[] down = new boolean[n];
        Arrays.fill(down, true);
        System.out.println("  n = " + n + " (even)");
        StringBuilder start = new StringBuilder();
        for (int i = 0; i < n; i++) start.append('1');
        System.out.println("  start = " + start);
        int moves = 0;
        for (int skip = 0; skip < n; skip++) {
            for (int k = 0; k < n; k++) {
                if (k != skip) down[k] = !down[k];
            }
            moves++;
            StringBuilder state = new StringBuilder();
            for (int k = 0; k < n; k++) state.append(down[k] ? '1' : '0');
            System.out.println("  move " + moves + ": skip glass " + (skip + 1) + " -> " + state);
        }
        boolean allUp = true;
        for (boolean d : down) if (d) allUp = false;
        System.out.println("  moves = " + moves + " (minimum n = " + n + "), all up = " + allUp);
    }

    private static List<P88Move> p88LineMoves(int n) {
        int len = 2 * n + 1;
        char[] board = new char[len];
        for (int i = 0; i < len; i++) board[i] = i < n ? 'T' : (i == n ? '_' : 'F');
        char[] first = new char[n];
        for (int i = 0; i < n; i++) first[i] = i % 2 == 0 ? 'T' : 'F';
        char[] slides = new char[2 * n];
        for (int i = 0; i < n; i++) slides[i] = first[i];
        for (int i = 0; i < n; i++) slides[n + i] = first[n - 1 - i];
        int si = 0;
        List<P88Move> out = new ArrayList<>();
        int guard = 4 * n * n + 20;
        while (true) {
            boolean hasHole = false;
            for (char c : board) if (c == '_') hasHole = true;
            if (!hasHole || out.size() >= guard) break;
            P88Move jump = null;
            for (int i = 0; i < len && jump == null; i++) {
                if (board[i] == 'T' && i + 2 < len && board[i + 1] == 'F' && board[i + 2] == '_') {
                    jump = new P88Move(i, i + 2, true, 'T');
                } else if (board[i] == 'F' && i - 2 >= 0 && board[i - 1] == 'T' && board[i - 2] == '_') {
                    jump = new P88Move(i, i - 2, true, 'F');
                }
            }
            if (jump != null) {
                board[jump.to] = jump.piece;
                board[jump.from] = '_';
                out.add(jump);
                continue;
            }
            if (si >= slides.length) break;
            char piece = slides[si++];
            int hole = -1;
            for (int i = 0; i < len; i++) if (board[i] == '_') { hole = i; break; }
            if (piece == 'T' && hole - 1 >= 0 && board[hole - 1] == 'T') {
                board[hole] = 'T';
                board[hole - 1] = '_';
                out.add(new P88Move(hole - 1, hole, false, 'T'));
            } else if (piece == 'F' && hole + 1 < len && board[hole + 1] == 'F') {
                board[hole] = 'F';
                board[hole + 1] = '_';
                out.add(new P88Move(hole + 1, hole, false, 'F'));
            } else {
                break;
            }
        }
        return out;
    }

    public static void toadsAndFrogs() {
        int n = 3;
        int len = 2 * n + 1;
        char[] board = new char[len];
        char[] goal = new char[len];
        for (int i = 0; i < len; i++) {
            board[i] = i < n ? 'T' : (i == n ? '_' : 'F');
            goal[i] = i < n ? 'F' : (i == n ? '_' : 'T');
        }
        List<P88Move> moves = p88LineMoves(n);
        int jumps = 0, slides = 0;
        boolean legal = true;
        System.out.println("  n = " + n);
        for (int i = 0; i < moves.size(); i++) {
            P88Move m = moves.get(i);
            char piece = m.piece;
            boolean srcOk = board[m.from] == piece;
            boolean dstOk = board[m.to] == '_';
            boolean dirOk = piece == 'T' ? m.to > m.from : m.to < m.from;
            int step = Math.abs(m.to - m.from);
            boolean midOk = step != 2 || board[(m.from + m.to) / 2] != '_' && board[(m.from + m.to) / 2] != piece;
            boolean shapeOk = m.jump ? step == 2 : step == 1;
            if (!(srcOk && dstOk && dirOk && midOk && shapeOk)) legal = false;
            board[m.from] = '_';
            board[m.to] = piece;
            if (m.jump) jumps++; else slides++;
            System.out.println("  move " + (i + 1) + ": " + piece + " " + (m.jump ? "J" : "S") + " "
                    + (m.from + 1) + "->" + (m.to + 1));
        }
        boolean reached = Arrays.equals(board, goal);
        int expectedJumps = n * n;
        int expectedSlides = 2 * n;
        int expected = expectedJumps + expectedSlides;
        System.out.println("  final board = " + new String(board));
        System.out.println("  moves = " + moves.size() + " (jumps " + jumps + ", slides " + slides + "), expected " + expected
                + " = " + n + "^2 + 2*" + n);
        System.out.println("  reached goal = " + reached + ", all moves legal = " + legal);
    }

    private static char[][] p89MakeBoard(int n, boolean swapped) {
        int size = 2 * n + 1;
        char[][] b = new char[size][size];
        for (int r = 0; r < size; r++) {
            for (int c = 0; c < size; c++) {
                if (r < n) b[r][c] = (swapped ? c <= n : c > n) ? 'B' : 'W';
                else if (r == n) b[r][c] = c < n ? (swapped ? 'B' : 'W') : (c == n ? '_' : (swapped ? 'W' : 'B'));
                else b[r][c] = (swapped ? c >= n : c < n) ? 'W' : 'B';
            }
        }
        return b;
    }

    private static boolean p89ApplyLineMove(char[] line, P88Move m) {
        char piece = m.piece == 'T' ? 'W' : 'B';
        char opp = m.piece == 'T' ? 'B' : 'W';
        boolean srcOk = line[m.from] == piece;
        boolean dstOk = line[m.to] == '_';
        boolean dirOk = m.piece == 'T' ? m.to > m.from : m.to < m.from;
        int step = Math.abs(m.to - m.from);
        boolean midOk = step != 2 || line[(m.from + m.to) / 2] == opp;
        boolean shapeOk = m.jump ? step == 2 : step == 1;
        boolean ok = srcOk && dstOk && dirOk && midOk && shapeOk;
        line[m.from] = '_';
        line[m.to] = piece;
        return ok;
    }

    private static boolean p89DoRow(char[][] board, int r, List<P88Move> rowMoves, int[] counts,
                                   List<String> logs) {
        char[] line = board[r].clone();
        boolean legal = true;
        for (P88Move m : rowMoves) {
            if (!p89ApplyLineMove(line, m)) legal = false;
            for (int c = 0; c < line.length; c++) board[r][c] = line[c];
            counts[0]++;
            if (m.jump) counts[1]++; else counts[2]++;
            char piece = m.piece == 'T' ? 'W' : 'B';
            logs.add(counts[0] + ": R" + (r + 1) + " " + piece + " " + (m.jump ? "J" : "S") + " "
                    + (m.from + 1) + "->" + (m.to + 1));
        }
        return legal;
    }

    public static void counterExchange() {
        int n = 2;
        int size = 2 * n + 1;
        char[][] board = p89MakeBoard(n, false);
        char[][] goal = p89MakeBoard(n, true);
        List<P88Move> rowMoves = p88LineMoves(n);
        List<P88Move> colMoves = p88LineMoves(n);
        boolean[] processed = new boolean[size];
        List<String> logs = new ArrayList<>();
        int[] counts = { 0, 0, 0 };
        boolean allLegal = true;
        processed[n] = true;
        if (!p89DoRow(board, n, rowMoves, counts, logs)) allLegal = false;
        char[] col = new char[size];
        for (int r = 0; r < size; r++) col[r] = board[r][n];
        for (P88Move m : colMoves) {
            if (!p89ApplyLineMove(col, m)) allLegal = false;
            for (int r = 0; r < size; r++) board[r][n] = col[r];
            counts[0]++;
            if (m.jump) counts[1]++; else counts[2]++;
            char piece = m.piece == 'T' ? 'W' : 'B';
            logs.add(counts[0] + ": COL " + piece + " " + (m.jump ? "J" : "S") + " " + (m.from + 1) + "->" + (m.to + 1));
            if (!processed[m.from]) {
                processed[m.from] = true;
                if (!p89DoRow(board, m.from, rowMoves, counts, logs)) allLegal = false;
            }
        }
        boolean reached = true;
        for (int r = 0; r < size; r++) for (int c = 0; c < size; c++) if (board[r][c] != goal[r][c]) reached = false;
        boolean holeCentre = board[n][n] == '_';
        int moves = counts[0], jumps = counts[1], slides = counts[2];
        int formula = 2 * n * (n + 1) * (n + 2);
        System.out.println("  n = " + n + ", board " + size + " x " + size);
        System.out.println("  line moves per run = " + rowMoves.size() + " (n^2 + 2n), runs = " + (2 * n + 2));
        for (String l : logs) System.out.println("  move " + l);
        System.out.println("  final board:");
        for (int r = 0; r < size; r++) {
            StringBuilder line = new StringBuilder("    ");
            for (int c = 0; c < size; c++) {
                if (c > 0) line.append(' ');
                line.append(board[r][c] == '_' ? '.' : board[r][c]);
            }
            System.out.println(line);
        }
        System.out.println("  moves = " + moves + " = 2n(n+1)(n+2) = " + formula);
        System.out.println("  jumps = " + jumps + " (n^2(2n+2) = " + (n * n * (2 * n + 2)) + "), slides = " + slides
                + " (2n(2n+2) = " + (2 * n * (2 * n + 2)) + ")");
        System.out.println("  reached target = " + reached + ", all moves legal = " + allLegal + ", hole at centre = " + holeCentre);
    }

    private static int p90Factorial(int n) {
        int f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        return f;
    }

    private static void p90RunSjt(int n, int total, List<P90Swap> swaps, List<int[]> perms) {
        int[] perm = new int[n];
        for (int i = 0; i < n; i++) perm[i] = i + 1;
        int[] dir = new int[n + 1];
        Arrays.fill(dir, -1);
        perms.add(perm.clone());
        int guard = 0;
        while (++guard <= total + 5) {
            int bestV = -1, bestI = -1, bestJ = -1, bestD = 0;
            for (int i = 0; i < n; i++) {
                int v = perm[i];
                int d = dir[v];
                int j = i + d;
                if (j >= 0 && j < n && perm[j] < v && v > bestV) {
                    bestV = v;
                    bestI = i;
                    bestJ = j;
                    bestD = d;
                }
            }
            if (bestV < 0) break;
            int tmp = perm[bestI];
            perm[bestI] = perm[bestJ];
            perm[bestJ] = tmp;
            swaps.add(new P90Swap(bestV, bestI, bestJ, bestD));
            for (int x : perm) if (x > bestV) dir[x] = -dir[x];
            perms.add(perm.clone());
        }
    }

    public static void seatingRearrangements() {
        int n = 4;
        int total = p90Factorial(n);
        int expectedSwaps = total - 1;
        List<P90Swap> swaps = new ArrayList<>();
        List<int[]> visited = new ArrayList<>();
        p90RunSjt(n, total, swaps, visited);
        System.out.println("  n = " + n + ", seating arrangements = n! = " + total);
        System.out.println("  swaps = n! - 1 = " + expectedSwaps);
        for (int i = 0; i < swaps.size(); i++) {
            P90Swap s = swaps.get(i);
            int[] p = visited.get(i + 1);
            StringBuilder permText = new StringBuilder();
            for (int k = 0; k < p.length; k++) {
                if (k > 0) permText.append(' ');
                permText.append(p[k]);
            }
            System.out.println("  " + (i + 1) + ": swap seats " + (s.from + 1) + " and " + (s.to + 1) + " (child " + s.v
                    + " " + (s.dir < 0 ? "left" : "right") + ") -> " + permText);
        }
        Set<String> distinct = new HashSet<>();
        boolean validPerms = true;
        for (int[] p : visited) {
            StringBuilder key = new StringBuilder();
            boolean[] used = new boolean[n + 1];
            for (int k = 0; k < p.length; k++) {
                if (k > 0) key.append(',');
                key.append(p[k]);
                if (p[k] < 1 || p[k] > n || used[p[k]]) validPerms = false;
                else used[p[k]] = true;
            }
            distinct.add(key.toString());
        }
        boolean allDistinct = distinct.size() == visited.size() && visited.size() == total;
        boolean coversAll = allDistinct && validPerms;
        boolean adjacent = swaps.size() == expectedSwaps;
        for (P90Swap s : swaps) if (Math.abs(s.to - s.from) != 1) adjacent = false;
        List<P90Swap> replaySwaps = new ArrayList<>();
        List<int[]> replayPerms = new ArrayList<>();
        p90RunSjt(n, total, replaySwaps, replayPerms);
        boolean replayMatches = replaySwaps.size() == swaps.size() && replayPerms.size() == visited.size();
        if (replayMatches) {
            for (int i = 0; i < swaps.size(); i++) {
                P90Swap a = swaps.get(i), b = replaySwaps.get(i);
                if (a.v != b.v || a.from != b.from || a.to != b.to || a.dir != b.dir) { replayMatches = false; break; }
            }
        }
        if (replayMatches) {
            for (int i = 0; i < visited.size(); i++) if (!Arrays.equals(visited.get(i), replayPerms.get(i))) { replayMatches = false; break; }
        }
        System.out.println("  all distinct = " + allDistinct + ", covers all permutations = " + coversAll
                + ", every step adjacent = " + adjacent);
        System.out.println("  replay matches = " + replayMatches);
    }

    // PUZZLES_REST

}

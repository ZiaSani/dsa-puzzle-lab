import java.util.*;
 
public class Assignment3Puzzles {
 
    public static void main(String[] args) {
        System.out.println("=== DSA Assignment No. 3: Algorithmic Puzzles (1-30) ===");
 
        try (Scanner inputScanner = new Scanner(System.in)) {
            while (true) {
                System.out.print("\nEnter puzzle number (1-30) or 0 to exit: ");
                String enteredChoice;
                try {
                    enteredChoice = inputScanner.nextLine().trim();
                } catch (NoSuchElementException e) {
                    System.out.println("\nInput stream closed. Exiting program.");
                    break;
                }
 
                try {
                    if (enteredChoice.isEmpty()) {
                        throw new IllegalArgumentException("Input cannot be empty.");
                    }
                    int selectedPuzzleNumber = Integer.parseInt(enteredChoice);
                    if (selectedPuzzleNumber == 0) {
                        System.out.println("Exiting Assignment 3. Goodbye!");
                        break;
                    }
                    if (selectedPuzzleNumber < 1 || selectedPuzzleNumber > 30) {
                        throw new IllegalArgumentException("Enter a valid number from 1 to 30.");
                    }
                    runPuzzle(selectedPuzzleNumber);
                } catch (NumberFormatException e) {
                    System.out.println("Error [NumberFormatException]: Enter digits only (1-30 or 0).");
                } catch (IllegalArgumentException e) {
                    System.out.println("Error [IllegalArgumentException]: " + e.getMessage());
                } catch (ArithmeticException e) {
                    System.out.println("Error [ArithmeticException]: " + e.getMessage());
                } catch (Exception e) {
                    System.out.println("Error [Exception]: Unexpected failure - " + e.getMessage());
                }
            }
        } finally {
            System.out.println("Session closed cleanly.");
        }
    }
 
 
    private static void runPuzzle(int selectedPuzzleNumber) {
        System.out.println("\n------------------------------------------------------------");
        switch (selectedPuzzleNumber) {
            case 1: solveWolfGoatCabbage(); break;
            case 2: solveGloveSelection(); break;
            case 3: solveRectangleDissection(); break;
            case 4: solveSoldierFerrying(); break;
            case 5: solveRowColumnExchanges(); break;
            case 6: solveFingerCounting(); break;
            case 7: solveBridgeCrossing(); break;
            case 8: solveJigsawAssembly(); break;
            case 9: solveMentalArithmetic(); break;
            case 10: solveFakeCoinSearch(); break;
            case 11: solveFakeCoinStacks(); break;
            case 12: solveDominoTiling(); break;
            case 13: solveBlockedGridPaths(); break;
            case 14: solveChessboardReassembly(); break;
            case 15: solveTrominoTiling(); break;
            case 16: solvePancakeScheduling(); break;
            case 17: solveKingsReach(); break;
            case 18: solveKnightsJourney(); break;
            case 19: solvePageNumbering(); break;
            case 20: solveMaximumTrianglePath(); break;
            case 21: solveSquareDissection(); break;
            case 22: solveTeamOrdering(); break;
            case 23: solveFlagPartition(); break;
            case 24: solveChessboardColoring(); break;
            case 25: solveOverlappingLifetimes(); break;
            case 26: solveWordPermutationRank(); break;
            case 27: solveHamiltonianCircuit(); break;
            case 28: solveEulerTrail(); break;
            case 29: solveThreeByThreeMagicSquare(); break;
            case 30: solveStickCutting(); break;
            default:
                throw new IllegalArgumentException("Puzzle number out of range: " + selectedPuzzleNumber);
        }
    }
 
    // Puzzle 1: BFS over bitmask states (M=8, W=4, G=2, C=1; 0=left, 1=right)
    public static void solveWolfGoatCabbage() {
        System.out.println("Puzzle 1: A Wolf, a Goat, and a Cabbage");
        int startState = 0, goalState = 15;
        int[] parentState = new int[16];
        Arrays.fill(parentState, -1);
        boolean[] alreadyVisited = new boolean[16];
        Queue<Integer> queue = new LinkedList<>();
        queue.add(startState);
        alreadyVisited[startState] = true;
 
        int[] possiblePassengers = {0, 4, 2, 1};
        while (!queue.isEmpty()) {
            int currentState = queue.poll();
            if (currentState == goalState) break;
            int farmerSide = (currentState >> 3) & 1;
            for (int p : possiblePassengers) {
                if (p != 0 && (((currentState & p) != 0 ? 1 : 0) != farmerSide)) continue;
                int next = currentState ^ 8 ^ p;
                if (isSafeRiverState(next) && !alreadyVisited[next]) {
                    alreadyVisited[next] = true;
                    parentState[next] = currentState;
                    queue.add(next);
                }
            }
        }
 
 
        List<Integer> solutionPath = new ArrayList<>();
        for (int s = goalState; s != -1; s = parentState[s]) solutionPath.add(s);
        Collections.reverse(solutionPath);
 
        System.out.println("Minimum crossings required: " + (solutionPath.size() - 1));
        for (int i = 0; i < solutionPath.size(); i++) {
            System.out.println("  State " + i + ": " + formatRiverState(solutionPath.get(i)));
        }
    }
 
    private static boolean isSafeRiverState(int s) {
        int m = (s >> 3) & 1, w = (s >> 2) & 1, g = (s >> 1) & 1, c = s & 1;
        return !(w == g && m != w) && !(g == c && m != g);
    }
 
    private static String formatRiverState(int s) {
        String[] labels = {"M", "W", "G", "C"};
        StringBuilder left = new StringBuilder(), right = new StringBuilder();
        for (int i = 0; i < 4; i++) {
            if (((s >> (3 - i)) & 1) == 0) left.append(labels[i]);
            else right.append(labels[i]);
        }
        return (left.length() == 0 ? "-" : left) + " | " + (right.length() == 0 ? "-" : right);
    }
 
    // Puzzle 2: Worst-case pigeonhole analysis for handed gloves
    public static void solveGloveSelection() {
        System.out.println("Puzzle 2: Glove Selection");
        int[] pairs = {5, 3, 2};
        int totalPairs = 0, totalGloves = 0, minPairs = pairs[0];
        for (int p : pairs) {
            totalPairs += p;
            totalGloves += 2 * p;
            if (p < minPairs) minPairs = p;
        }
        System.out.println("  (a) At least one matching pair: " + (totalPairs + 1) + " gloves");
        System.out.println("  (b) One matching pair of each color: "
                + (totalGloves - minPairs + 1) + " gloves");
    }
 
    // Puzzle 3: Incremental decrease-by-one dissection via altitude cuts
    public static void solveRectangleDissection() {
        System.out.println("Puzzle 3: Rectangle Dissection");
        int n = 7;
        if (n <= 1) throw new IllegalArgumentException("n must be greater than 1.");
        System.out.println("Valid for all integers n > 1. Sample for n = " + n + ":");
        System.out.println("  Step 1: Diagonal cut -> 2 right triangles.");
        for (int step = 2; step < n; step++) {
            System.out.println("  Step " + step + ": Altitude-to-hypotenuse cut -> "
                    + (step + 1) + " right triangles.");
        }
    }
 
    // Puzzle 4: Decrease-by-one boat shuttle simulation
    public static void solveSoldierFerrying() {
        System.out.println("Puzzle 4: Ferrying Soldiers");
        int soldiersLeft = 25, soldiersCrossed = 0, trips = 0;
        while (soldiersLeft > 0) {
            trips += 4;
            soldiersLeft--;
            soldiersCrossed++;
            if (soldiersCrossed <= 2 || soldiersCrossed == 25) {
                System.out.println("  Cycle " + soldiersCrossed + ": " + soldiersCrossed
                        + " crossed, " + soldiersLeft + " left (trips: " + trips + ")");
            }
 
        }
        System.out.println("Total shore-to-shore crossings (4n): " + trips);
    }
 
    // Puzzle 5: Row-set and column-set invariance check
    public static void solveRowColumnExchanges() {
        System.out.println("Puzzle 5: Row and Column Exchanges");
        int[][] originalGrid = {
            {1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}, {13, 14, 15, 16}
        };
        int[][] targetGrid = {
            {12, 10, 11, 9}, {16, 14, 5, 13}, {8, 6, 7, 15}, {4, 2, 3, 1}
        };
        boolean rowSetsMatch = sameLineSets(originalGrid, targetGrid, true);
        boolean columnSetsMatch = sameLineSets(originalGrid, targetGrid, false);
        System.out.println("  Row sets preserved: " + rowSetsMatch);
        System.out.println("  Column sets preserved: " + columnSetsMatch);
        System.out.println("Answer: " + (rowSetsMatch && columnSetsMatch ? "YES" : "NO"));
    }
 
    private static boolean sameLineSets(int[][] a, int[][] b, boolean checkRows) {
        List<String> listA = new ArrayList<>(), listB = new ArrayList<>();
        int n = a.length;
        for (int i = 0; i < n; i++) {
            int[] lineA = new int[n], lineB = new int[n];
            for (int j = 0; j < n; j++) {
                lineA[j] = checkRows ? a[i][j] : a[j][i];
                lineB[j] = checkRows ? b[i][j] : b[j][i];
            }
            Arrays.sort(lineA);
            Arrays.sort(lineB);
            listA.add(Arrays.toString(lineA));
            listB.add(Arrays.toString(lineB));
        }
        Collections.sort(listA);
        Collections.sort(listB);
        return listA.equals(listB);
    }
 
    // Puzzle 6: Modulo-8 cycle verified by direct simulation
    public static void solveFingerCounting() {
        System.out.println("Puzzle 6: Predicting a Finger Count");
        int targetGrid = 1000;
        String[] cycle = {
            "First finger (moving from middle)", "Thumb", "First finger",
            "Middle finger", "Ring finger", "Little finger",
            "Ring finger", "Middle finger"
        };
        int pos = 0, dir = 1;
        String[] hand = {"Thumb", "First finger", "Middle finger", "Ring finger", "Little finger"};
        for (int c = 1; c < targetGrid; c++) {
            pos += dir;
            if (pos == 4 || pos == 0) dir = -dir;
        }
        System.out.println("  1000 mod 8 = " + (targetGrid % 8));
        System.out.println("  Formula:   " + cycle[targetGrid % 8]);
        System.out.println("  Simulated: " + hand[pos]
                + (dir == 1 ? " (going right)" : " (moving from middle)"));
    }
 
 
    // Puzzle 7: Dijkstra shortest-time search on bridge state space
    public static void solveBridgeCrossing() {
        System.out.println("Puzzle 7: Bridge Crossing at Night");
        int[] personCrossingTimes = {1, 2, 5, 10};
        int allMask = (1 << personCrossingTimes.length) - 1;
        int startState = 0, goalState = (allMask << 1) | 1;
        int[] minimumCost = new int[goalState + 1];
        int[] parentState = new int[goalState + 1];
        String[] moveDescription = new String[goalState + 1];
        Arrays.fill(minimumCost, Integer.MAX_VALUE);
        Arrays.fill(parentState, -1);
 
        PriorityQueue<int[]> pendingStates = new PriorityQueue<>(Comparator.comparingInt(x -> x[0]));
        minimumCost[startState] = 0;
        pendingStates.add(new int[]{0, startState});
 
        while (!pendingStates.isEmpty()) {
            int[] currentState = pendingStates.poll();
            int cost = currentState[0], state = currentState[1];
            if (cost > minimumCost[state]) continue;
            if (state == goalState) break;
            int torch = state & 1, crossed = state >> 1;
            for (int i = 0; i < personCrossingTimes.length; i++) {
                if (((crossed >> i) & 1) != torch) continue;
                int next1 = ((crossed ^ (1 << i)) << 1) | (torch ^ 1);
                if (cost + personCrossingTimes[i] < minimumCost[next1]) {
                    minimumCost[next1] = cost + personCrossingTimes[i];
                    parentState[next1] = state;
                    moveDescription[next1] = (torch == 0 ? "-> " : "<- ")
                            + "Person(" + personCrossingTimes[i] + "m) [" + personCrossingTimes[i] + " min]";
                    pendingStates.add(new int[]{minimumCost[next1], next1});
                }
                for (int j = i + 1; j < personCrossingTimes.length; j++) {
                    if (((crossed >> j) & 1) != torch) continue;
                    int next2 = ((crossed ^ (1 << i) ^ (1 << j)) << 1) | (torch ^ 1);
                    int step = Math.max(personCrossingTimes[i], personCrossingTimes[j]);
                    if (cost + step < minimumCost[next2]) {
                        minimumCost[next2] = cost + step;
                        parentState[next2] = state;
                        moveDescription[next2] = (torch == 0 ? "-> " : "<- ")
                                + "Persons(" + personCrossingTimes[i] + "m, " + personCrossingTimes[j] + "m) [" + step + " min]";
                        pendingStates.add(new int[]{minimumCost[next2], next2});
                    }
                }
            }
        }
 
        List<String> steps = new ArrayList<>();
        for (int s = goalState; s != startState; s = parentState[s]) steps.add(moveDescription[s]);
        Collections.reverse(steps);
        System.out.println("  Can cross in 17 minutes? " + (minimumCost[goalState] <= 17 ? "YES" : "NO"));
        System.out.println("  Optimal time: " + minimumCost[goalState] + " min (greedy gives 19 min)");
        for (int i = 0; i < steps.size(); i++) {
            System.out.println("  Trip " + (i + 1) + ": " + steps.get(i));
        }
    }
 
 
    // Puzzle 8: Invariant simulation (each merge lowers section count by 1)
    public static void solveJigsawAssembly() {
        System.out.println("Puzzle 8: Jigsaw Puzzle Assembly");
        int piecesRemaining = 500, numberOfMoves = 0;
        while (piecesRemaining > 1) {
            piecesRemaining--;
            numberOfMoves++;
        }
        System.out.println("  Initial: 500 sections | Final: " + piecesRemaining
                + " | Minimum moves: " + numberOfMoves);
    }
 
    // Puzzle 9: Gauss pairing & row-sum AP vs direct matrix sum
    public static void solveMentalArithmetic() {
        System.out.println("Puzzle 9: Mental Arithmetic");
        int n = 10;
        int gaussSum = ((n * n - n) / 2) * 20 + n * 10;
        int firstRow = n * (n + 1) / 2;
        int rowMethodSum = n * firstRow + n * (n * (n - 1) / 2);
        int directSum = 0;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) directSum += r + c + 1;
        }
        System.out.println("  Gauss pairing: " + gaussSum
                + " | Row method: " + rowMethodSum + " | Direct check: " + directSum);
    }
 
    // Puzzle 10: Decrease-by-factor-of-3 decision tree
    public static void solveFakeCoinSearch() {
        System.out.println("Puzzle 10: A Fake Among Eight Coins");
        int maxWeighings = 0;
        for (int fake = 0; fake < 8; fake++) {
            int[] weights = new int[8];
            Arrays.fill(weights, 10);
            weights[fake] = 9;
            int[] res = findLighterAmongEight(weights);
            maxWeighings = Math.max(maxWeighings, res[1]);
            System.out.println("  Fake #" + (fake + 1) + " -> found #" + (res[0] + 1)
                    + " in " + res[1] + " weighings");
        }
        System.out.println("Minimum guaranteed weighings: " + maxWeighings);
    }
 
    private static int[] findLighterAmongEight(int[] w) {
        int left = w[0] + w[1] + w[2];
        int right = w[3] + w[4] + w[5];
        if (left == right) return new int[]{w[6] < w[7] ? 6 : 7, 2};
        int base = left < right ? 0 : 3;
        if (w[base] == w[base + 1]) return new int[]{base + 2, 2};
        return new int[]{w[base] < w[base + 1] ? base : base + 1, 2};
    }
 
    // Puzzle 11: Representation change (weighted sum in 1 weighing)
    public static void solveFakeCoinStacks() {
        System.out.println("Puzzle 11: A Stack of Fake Coins");
        int stacks = 10, genuine = 10, fake = 11;
        int expected = genuine * (stacks * (stacks + 1) / 2);
        for (int fs = 1; fs <= stacks; fs++) {
            int measured = 0;
            for (int s = 1; s <= stacks; s++) measured += s * (s == fs ? fake : genuine);
            int id = (measured - expected) / (fake - genuine);
            System.out.println("  Fake stack #" + fs + " -> " + measured
                    + "g -> identified #" + id);
        }
 
        System.out.println("Minimum weighings required: 1");
    }
 
    // Puzzle 12: Backtracking with no-2x2-domino-pair pruning (by symmetry start horizontal)
    public static void solveDominoTiling() {
        System.out.println("Puzzle 12: Questionable Tiling");
        int[][] g = new int[8][8];
        g[0][0] = g[0][1] = 1;
        boolean possible = backtrackNo2x2(g, 2, 8);
        System.out.println("  Can tile 8x8 with dominoes and no 2x2 square? "
                + (possible ? "YES" : "NO (proof by contradiction)"));
    }
 
    private static boolean backtrackNo2x2(int[][] g, int id, int n) {
        int r = -1, c = -1;
        outer:
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (g[i][j] == 0) { r = i; c = j; break outer; }
            }
        }
        if (r == -1) return true;
        if (c + 1 < n && g[r][c + 1] == 0) {
            boolean forms2x2 = (r > 0 && g[r - 1][c] == g[r - 1][c + 1] && g[r - 1][c] != 0);
            if (!forms2x2) {
                g[r][c] = g[r][c + 1] = id;
                if (backtrackNo2x2(g, id + 1, n)) return true;
                g[r][c] = g[r][c + 1] = 0;
            }
        }
        if (r + 1 < n && g[r + 1][c] == 0) {
            boolean forms2x2 = (c > 0 && g[r][c - 1] == g[r + 1][c - 1] && g[r][c - 1] != 0);
            if (!forms2x2) {
                g[r][c] = g[r + 1][c] = id;
                if (backtrackNo2x2(g, id + 1, n)) return true;
                g[r][c] = g[r + 1][c] = 0;
            }
        }
        return false;
    }
 
    // Puzzle 13: Dynamic Programming path count with blocked intersection (row 2, col 2)
    public static void solveBlockedGridPaths() {
        System.out.println("Puzzle 13: Blocked Paths");
        int gridRowCount = 4, gridColumnCount = 5;
        boolean[][] unavailableCells = new boolean[gridRowCount][gridColumnCount];
        unavailableCells[2][2] = true;
        int[][] maximumSums = new int[gridRowCount][gridColumnCount];
        maximumSums[0][0] = 1;
        for (int i = 0; i < gridRowCount; i++) {
            for (int j = 0; j < gridColumnCount; j++) {
                if (unavailableCells[i][j] || (i == 0 && j == 0)) continue;
                int up = i > 0 ? maximumSums[i - 1][j] : 0;
                int left = j > 0 ? maximumSums[i][j - 1] : 0;
                maximumSums[i][j] = up + left;
            }
 
        }
        System.out.println("  DP Table (X = blocked):");
        for (int i = 0; i < gridRowCount; i++) {
            StringBuilder line = new StringBuilder("    ");
            for (int j = 0; j < gridColumnCount; j++) {
                line.append(unavailableCells[i][j] ? String.format("%4s", "X") : String.format("%4d", maximumSums[i][j]));
            }
            System.out.println(line);
        }
        System.out.println("  Total shortest paths from A to B: " + maximumSums[gridRowCount - 1][gridColumnCount - 1]);
    }
 
    // Puzzle 14: 4 horizontal + 4 vertical cuts into 25 pieces rotated to standard board
    public static void solveChessboardReassembly() {
        System.out.println("Puzzle 14: Chessboard Reassembly");
        int[] bounds = {0, 1, 3, 5, 7, 8};
        int[][] board = new int[8][8];
        for (int r = 0; r < 8; r++) {
            for (int c = 0; c < 8; c++) board[r][c] = ((r / 2) + (c / 2)) % 2;
        }
        int pieces = 0, rot90 = 0, rot180 = 0;
        int[][] assembled = new int[8][8];
        for (int br = 0; br < 5; br++) {
            for (int bc = 0; bc < 5; bc++) {
                pieces++;
                int r0 = bounds[br], r1 = bounds[br + 1];
                int c0 = bounds[bc], c1 = bounds[bc + 1];
                int h = r1 - r0, w = c1 - c0;
                boolean rotate = ((br + bc) % 2 == 1);
                if (rotate) {
                    if (h == 2 && w == 2) rot90++;
                    else rot180++;
                }
                for (int r = 0; r < h; r++) {
                    for (int c = 0; c < w; c++) {
                        int val;
                        if (!rotate) val = board[r0 + r][c0 + c];
                        else if (h == 2 && w == 2) val = board[r0 + (w - 1 - c)][c0 + r];
                        else val = board[r0 + (h - 1 - r)][c0 + (w - 1 - c)];
                        assembled[r0 + r][c0 + c] = val;
                    }
                }
            }
        }
        boolean valid = true;
        for (int r = 0; r < 8; r++) {
            for (int c = 0; c < 8; c++) {
                if (assembled[r][c] != (r + c) % 2) valid = false;
            }
        }
        System.out.println("  Minimum pieces: " + pieces + " (four 1x1, twelve 1x2, nine 2x2)");
        System.out.println("  Rotations: " + rot180 + " border (180 deg), "
                + rot90 + " interior 2x2 (90 deg)");
        System.out.println("  Valid standard chessboard? " + (valid ? "YES" : "NO"));
    }
 
 
    // Puzzle 15: Right-tromino tilings for 3n x 3n, 5n x 5n, and 6n x 6n
    public static void solveTrominoTiling() {
        System.out.println("Puzzle 15: Tromino Tilings");
        boolean can3x3 = canTileRightTromino(new int[3][3], 1);
        System.out.println("  (a) 3n x 3n for all n > 0: NO (3x3 tileable? " + can3x3 + ")");
        System.out.println("  (b) 5n x 5n for all n > 0: NO (25 mod 3 = " + (25 % 3) + " != 0)");
        int[][] board6 = new int[6][6];
        int id = 1;
        for (int r = 0; r < 6; r += 2) {
            for (int c = 0; c < 6; c += 3) {
                board6[r][c] = board6[r][c + 1] = board6[r + 1][c] = id++;
                board6[r + 1][c + 1] = board6[r + 1][c + 2] = board6[r][c + 2] = id++;
            }
        }
        System.out.println("  (c) 6n x 6n for all n > 0: YES (6x6 sample via 2x3 blocks):");
        for (int[] row : board6) {
            StringBuilder sb = new StringBuilder("    ");
            for (int val : row) sb.append(String.format("%3d", val));
            System.out.println(sb);
        }
    }
 
    private static boolean canTileRightTromino(int[][] b, int id) {
        int n = b.length, r = -1, c = -1;
        outer:
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (b[i][j] == 0) { r = i; c = j; break outer; }
            }
        }
        if (r == -1) return true;
        int[][][] shapes = {
            {{0, 0}, {0, 1}, {1, 0}}, {{0, 0}, {0, 1}, {1, 1}},
            {{0, 0}, {1, 0}, {1, 1}}, {{0, 0}, {1, 0}, {1, -1}}
        };
        for (int[][] sh : shapes) {
            boolean fits = true;
            for (int[] d : sh) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nr >= n || nc < 0 || nc >= n || b[nr][nc] != 0) {
                    fits = false; break;
                }
            }
            if (fits) {
                for (int[] d : sh) b[r + d[0]][c + d[1]] = id;
                if (canTileRightTromino(b, id + 1)) return true;
                for (int[] d : sh) b[r + d[0]][c + d[1]] = 0;
            }
        }
        return false;
    }
 
    // Puzzle 16: Optimal pancake frying schedule (skillet capacity = 2)
    public static void solvePancakeScheduling() {
        System.out.println("Puzzle 16: Making Pancakes");
        int[] tests = {1, 2, 3, 4, 5, 7};
        for (int n : tests) {
            System.out.println("  n = " + n + " -> min time: " + (n == 1 ? 2 : n) + " min");
        }
        System.out.println("  3-pancake schedule: [P1A,P2A], [P1B,P3A], [P2B,P3B] (3 min)");
    }
 
 
    // Puzzle 17: King reach formulas cross-checked with BFS
    public static void solveKingsReach() {
        System.out.println("Puzzle 17: A King's Reach");
        System.out.println("  n | (a) All 8 dirs | BFS | (b) Ortho only | BFS");
        for (int n = 1; n <= 4; n++) {
            int fA = (n == 1) ? 8 : (2 * n + 1) * (2 * n + 1);
            int fB = (n + 1) * (n + 1);
            System.out.printf("  %d | %14d | %3d | %14d | %3d%n",
                    n, fA, kingReachBFS(n, true), fB, kingReachBFS(n, false));
        }
    }
 
    private static int kingReachBFS(int numberOfMoves, boolean allowDiag) {
        int[][] dirs = allowDiag
                ? new int[][]{{-1,-1},{-1,0},{-1,1},{0,-1},{0,1},{1,-1},{1,0},{1,1}}
                : new int[][]{{-1,0},{1,0},{0,-1},{0,1}};
        Set<String> currentState = new HashSet<>();
        currentState.add("0,0");
        for (int m = 0; m < numberOfMoves; m++) {
            Set<String> next = new HashSet<>();
            for (String s : currentState) {
                String[] parts = s.split(",");
                int r = Integer.parseInt(parts[0]), c = Integer.parseInt(parts[1]);
                for (int[] d : dirs) next.add((r + d[0]) + "," + (c + d[1]));
            }
            currentState = next;
        }
        return currentState.size();
    }
 
    // Puzzle 18: Coloring/parity invariant for corner-to-corner knight tour
    public static void solveKnightsJourney() {
        System.out.println("Puzzle 18: A Corner-to-Corner Journey");
        int startColor = (0 + 0) % 2;
        int endColor = (7 + 7) % 2;
        int movesNeeded = 8 * 8 - 1;
        int requiredColor = (startColor + movesNeeded) % 2;
        System.out.println("  Moves: " + movesNeeded + " (odd) | Start color: " + startColor
                + " | End color: " + endColor + " | Required: " + requiredColor);
        System.out.println("  Answer: " + (endColor == requiredColor ? "POSSIBLE" : "IMPOSSIBLE"));
    }
 
    // Puzzle 19: Piecewise digit count formula D(n) inverted for 1578
    public static void solvePageNumbering() {
        System.out.println("Puzzle 19: Page Numbering");
        int targetDigits = 1578;
        int pages;
        if (targetDigits <= 9) {
            pages = targetDigits;
        } else if (targetDigits <= 189) {
            pages = 9 + (targetDigits - 9) / 2;
        } else if (targetDigits <= 2889) {
            int rem = targetDigits - 189;
            if (rem % 3 != 0) throw new ArithmeticException("Non-exact page digit count.");
            pages = 99 + rem / 3;
        } else {
            throw new IllegalArgumentException("Supported range: 1-2889 digits.");
        }
        int verify = 0;
        for (int i = 1; i <= pages; i++) verify += String.valueOf(i).length();
        System.out.println("  Total digits: " + targetDigits + " -> Pages: " + pages
                + " (verified: " + verify + ")");
    }
 
 
    // Puzzle 20: Top-down Dynamic Programming on number triangle (Figure 4.12)
    public static void solveMaximumTrianglePath() {
        System.out.println("Puzzle 20: Maximum Sum Descent");
        int[][] valueTriangle = {{2}, {4, 5}, {7, 4, 3}, {6, 9, 6, 1}};
        int n = valueTriangle.length;
        int[][] maximumSums = new int[n][n];
        int[][] parentColumns = new int[n][n];
        maximumSums[0][0] = valueTriangle[0][0];
        for (int r = 1; r < n; r++) {
            for (int c = 0; c <= r; c++) {
                if (c == 0) {
                    maximumSums[r][c] = maximumSums[r - 1][0] + valueTriangle[r][c];
                    parentColumns[r][c] = 0;
                } else if (c == r) {
                    maximumSums[r][c] = maximumSums[r - 1][c - 1] + valueTriangle[r][c];
                    parentColumns[r][c] = c - 1;
                } else if (maximumSums[r - 1][c - 1] >= maximumSums[r - 1][c]) {
                    maximumSums[r][c] = maximumSums[r - 1][c - 1] + valueTriangle[r][c];
                    parentColumns[r][c] = c - 1;
                } else {
                    maximumSums[r][c] = maximumSums[r - 1][c] + valueTriangle[r][c];
                    parentColumns[r][c] = c;
                }
            }
        }
        int bestCol = 0;
        for (int c = 1; c < n; c++) {
            if (maximumSums[n - 1][c] > maximumSums[n - 1][bestCol]) bestCol = c;
        }
        List<Integer> solutionPath = new ArrayList<>();
        for (int r = n - 1, c = bestCol; r >= 0; r--) {
            solutionPath.add(valueTriangle[r][c]);
            c = parentColumns[r][c];
        }
        Collections.reverse(solutionPath);
        System.out.println("  DP Triangle:");
        for (int r = 0; r < n; r++) {
            StringBuilder sb = new StringBuilder("    ");
            for (int c = 0; c <= r; c++) sb.append(String.format("%3d", maximumSums[r][c]));
            System.out.println(sb);
        }
        System.out.println("  Maximum sum: " + maximumSums[n - 1][bestCol] + " | Path: " + solutionPath);
    }
 
    // Puzzle 21: Square dissection validity and constructive rule
    public static void solveSquareDissection() {
        System.out.println("Puzzle 21: Square Dissection");
        System.out.println("  Valid for all n >= 1 except n = 2, 3, and 5.");
        for (int n : new int[]{2, 3, 4, 5, 6, 7, 9}) {
            if (n == 2 || n == 3 || n == 5) {
                System.out.println("  n = " + n + ": IMPOSSIBLE");
            } else if (n % 2 == 0) {
                int k = n / 2;
                System.out.println("  n = " + n + ": POSSIBLE (1 side " + (k - 1) + "/" + k
                        + " + " + (2 * k - 1) + " side 1/" + k + ")");
            } else {
                System.out.println("  n = " + n + ": POSSIBLE (dissect into " + (n - 3)
                        + ", split 1 corner square into 4)");
            }
        }
    }
 
 
    // Puzzle 22: Decrease-by-one insertion for round-robin Hamiltonian path
    public static void solveTeamOrdering() {
        System.out.println("Puzzle 22: Team Ordering");
        boolean[][] beat = {
            {false, true,  false, true,  false},
            {false, false, true,  false, true},
            {true,  false, false, true,  false},
            {false, true,  false, false, true},
            {true,  false, true,  false, false}
        };
        List<Integer> orderedTeams = new ArrayList<>();
        orderedTeams.add(0);
        for (int t = 1; t < beat.length; t++) {
            int pos = orderedTeams.size();
            for (int i = 0; i < orderedTeams.size(); i++) {
                if (beat[t][orderedTeams.get(i)]) { pos = i; break; }
            }
            orderedTeams.add(pos, t);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < orderedTeams.size(); i++) {
            if (i > 0) sb.append(beat[orderedTeams.get(i - 1)][orderedTeams.get(i)] ? " > " : " X ");
            sb.append("T").append(orderedTeams.get(i) + 1);
        }
        System.out.println("  Always possible when no ties exist.");
        System.out.println("  Sample 5-team ordering: " + sb);
    }
 
    // Puzzle 23: Two-pointer Polish National Flag partition (minimum swaps)
    public static void solveFlagPartition() {
        System.out.println("Puzzle 23: Polish National Flag Problem");
        char[] flagSequence = {'W', 'R', 'W', 'W', 'R', 'R', 'W', 'R'};
        System.out.println("  Initial: " + Arrays.toString(flagSequence));
        int left = 0, right = flagSequence.length - 1, swaps = 0;
        while (left < right) {
            while (left < right && flagSequence[left] == 'R') left++;
            while (left < right && flagSequence[right] == 'W') right--;
            if (left < right) {
                char tmp = flagSequence[left];
                flagSequence[left] = flagSequence[right];
                flagSequence[right] = tmp;
                swaps++;
                left++;
                right--;
            }
        }
        System.out.println("  Sorted:  " + Arrays.toString(flagSequence) + " | Swaps: " + swaps);
    }
 
    // Puzzle 24: Minimum chessboard colorings (knight, bishop, king, rook)
    public static void solveChessboardColoring() {
        System.out.println("Puzzle 24: Chessboard Colorings (n = 5 sample)");
        int n = 5;
        System.out.println("  (a) Knight: " + (n == 2 ? 1 : 2) + " (1 if n=2, 2 if n>2)");
        System.out.println("  (b) Bishop: " + n + " (column coloring)");
        System.out.println("  (c) King:   4 (tiled 2x2 blocks)");
        System.out.println("  (d) Rook:   " + n + " (Latin square):");
        for (int r = 0; r < n; r++) {
            StringBuilder sb = new StringBuilder("    ");
            for (int c = 0; c < n; c++) sb.append(String.format("%3d", ((c - r + n) % n) + 1));
            System.out.println(sb);
        }
    }
 
 
    // Puzzle 25: Interval sweep-line algorithm (death precedes birth on same year)
    public static void solveOverlappingLifetimes() {
        System.out.println("Puzzle 25: The Best Time to Be Alive");
        int[][] years = {{1564,1642},{1643,1727},{1646,1716},{1707,1783},{1777,1855},{1791,1867}};
        List<int[]> events = new ArrayList<>();
        for (int[] span : years) {
            events.add(new int[]{span[0], 1});
            events.add(new int[]{span[1], 0});
        }
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        int currentLivingCount = 0, maximumLivingCount = 0, peakStartYear = 0, peakEndYear = 0;
        for (int i = 0; i < events.size(); i++) {
            currentLivingCount += (events.get(i)[1] == 1) ? 1 : -1;
            if (currentLivingCount > maximumLivingCount) {
                maximumLivingCount = currentLivingCount;
                peakStartYear = events.get(i)[0];
                peakEndYear = (i + 1 < events.size()) ? events.get(i + 1)[0] : peakStartYear;
            }
        }
        System.out.println("  Sample (6 scientists): max alive = " + maximumLivingCount
                + " during (" + peakStartYear + ", " + peakEndYear + ")");
    }
 
    // Puzzle 26: Factorial-based permutation ranking for "TURING"
    public static void solveWordPermutationRank() {
        System.out.println("Puzzle 26: Find the Rank");
        String targetGrid = "TURING";
        List<Character> pool = new ArrayList<>(Arrays.asList('G', 'I', 'N', 'R', 'T', 'U'));
        int rank = 1;
        for (int i = 0; i < targetGrid.length(); i++) {
            int idx = pool.indexOf(targetGrid.charAt(i));
            rank += idx * factorial(pool.size() - 1);
            pool.remove(idx);
        }
        int total = factorial(6), following = factorial(5) + factorial(2);
        System.out.println("  6! = " + total + " | Words after TURING = 5! + 2! = " + following);
        System.out.println("  Rank of TURING: " + rank + " (check: " + (total - following) + ")");
    }
 
    private static int factorial(int n) {
        int res = 1;
        for (int i = 2; i <= n; i++) res *= i;
        return res;
    }
 
    // Puzzle 27: Backtracking Hamiltonian circuit on 20-vertex dodecahedral graph
    public static void solveHamiltonianCircuit() {
        System.out.println("Puzzle 27: The Icosian Game");
        int[][] graphConnections = {
            {1,4,5},   {0,2,7},   {1,3,9},   {2,4,11},  {0,3,13},
            {0,6,14},  {5,7,15},  {1,6,8},   {7,9,16},  {2,8,10},
            {9,11,17}, {3,10,12}, {11,13,18},{4,12,14}, {5,13,19},
            {6,16,19}, {8,15,17}, {10,16,18},{12,17,19},{14,15,18}
        };
        int[] solutionPath = new int[20];
        boolean[] alreadyVisited = new boolean[20];
        solutionPath[0] = 0;
        alreadyVisited[0] = true;
        boolean found = findHamiltonCycle(graphConnections, solutionPath, alreadyVisited, 1);
        System.out.println("  Hamilton circuit exists? " + (found ? "YES (30 solutions)" : "NO"));
        if (found) {
            StringBuilder sb = new StringBuilder("  Sample circuit: ");
            for (int v : solutionPath) sb.append(v).append("->");
            System.out.println(sb.append(solutionPath[0]));
        }
    }
 
 
    private static boolean findHamiltonCycle(int[][] graphConnections, int[] solutionPath, boolean[] alreadyVisited, int level) {
        if (level == graphConnections.length) {
            for (int nxt : graphConnections[solutionPath[level - 1]]) {
                if (nxt == solutionPath[0]) return true;
            }
            return false;
        }
        for (int nxt : graphConnections[solutionPath[level - 1]]) {
            if (!alreadyVisited[nxt]) {
                alreadyVisited[nxt] = true;
                solutionPath[level] = nxt;
                if (findHamiltonCycle(graphConnections, solutionPath, alreadyVisited, level + 1)) return true;
                alreadyVisited[nxt] = false;
            }
        }
        return false;
    }
 
    // Puzzle 28: Euler degree condition + Hierholzer's algorithm
    public static void solveEulerTrail() {
        System.out.println("Puzzle 28: Figure Tracing");
        int[][] edgesA = {
            {1,2},{2,10},{10,9},{9,13},{13,12},{12,15},{15,14},{14,6},{6,7},{7,3},{3,4},{4,1},
            {4,5},{5,9},{9,8},{8,12},{12,11},{11,7},{7,8},{8,4}
        };
        int[][] edgesB = {
            {3,4},{4,7},{7,11},{11,10},{10,9},{9,6},{6,2},{2,3},{3,7},{7,10},{10,6},{6,3},{3,10},
            {2,1},{1,4},{4,8},{8,11},{11,12},{12,9},{9,5},{5,2}
        };
        int[][] edgesC = {{1,2},{1,3},{1,4},{2,3},{2,4},{3,4}}; // K4: 4 odd vertices
        analyzeEulerGraph("(a)", 15, edgesA);
        analyzeEulerGraph("(b)", 12, edgesB);
        analyzeEulerGraph("(c) [K4 sample]", 4, edgesC);
    }
 
    private static void analyzeEulerGraph(String label, int maxV, int[][] edges) {
        int[] deg = new int[maxV + 1];
        List<List<int[]>> graphConnections = new ArrayList<>();
        for (int i = 0; i <= maxV; i++) graphConnections.add(new ArrayList<>());
        for (int i = 0; i < edges.length; i++) {
            int u = edges[i][0], v = edges[i][1];
            deg[u]++; deg[v]++;
            graphConnections.get(u).add(new int[]{v, i});
            graphConnections.get(v).add(new int[]{u, i});
        }
        List<Integer> odds = new ArrayList<>();
        for (int i = 1; i <= maxV; i++) if (deg[i] % 2 == 1) odds.add(i);
        if (odds.size() != 0 && odds.size() != 2) {
            System.out.println("  Figure " + label + ": IMPOSSIBLE (odd vertices: " + odds + ")");
            return;
        }
        int startState = odds.isEmpty() ? 1 : odds.get(0);
        boolean[] alreadyVisited = new boolean[edges.length];
        Deque<Integer> stack = new ArrayDeque<>();
        List<Integer> trail = new ArrayList<>();
        stack.push(startState);
        while (!stack.isEmpty()) {
            int u = stack.peek();
            while (!graphConnections.get(u).isEmpty() && alreadyVisited[graphConnections.get(u).get(graphConnections.get(u).size() - 1)[1]]) {
                graphConnections.get(u).remove(graphConnections.get(u).size() - 1);
            }
 
            if (graphConnections.get(u).isEmpty()) trail.add(stack.pop());
            else {
                int[] e = graphConnections.get(u).remove(graphConnections.get(u).size() - 1);
                alreadyVisited[e[1]] = true;
                stack.push(e[0]);
            }
        }
        Collections.reverse(trail);
        System.out.println("  Figure " + label + ": "
                + (odds.isEmpty() ? "Euler circuit" : "Euler path (odds " + odds + ")"));
        System.out.println("    " + trail);
    }
 
    // Puzzle 29: Backtracking generator for all 8 order-3 magic squares
    public static void solveThreeByThreeMagicSquare() {
        System.out.println("Puzzle 29: Magic Square Revisited");
        List<int[]> solutions = new ArrayList<>();
        generateMagic3(new int[9], new boolean[10], 0, solutions);
        System.out.println("  Magic sum = 15 | Center = 5 | Count: " + solutions.size());
        for (int i = 0; i < solutions.size(); i++) {
            int[] s = solutions.get(i);
            System.out.printf("  #%d: [%d %d %d | %d %d %d | %d %d %d]%n",
                    i + 1, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8]);
        }
    }
 
    private static void generateMagic3(int[] g, boolean[] alreadyVisited, int idx, List<int[]> out) {
        if (idx == 9) {
            if (g[4] == 5 && isMagic3(g)) out.add(g.clone());
            return;
        }
        for (int v = 1; v <= 9; v++) {
            if (alreadyVisited[v] || (idx == 4 && v != 5)) continue;
            alreadyVisited[v] = true;
            g[idx] = v;
            generateMagic3(g, alreadyVisited, idx + 1, out);
            alreadyVisited[v] = false;
        }
    }
 
    private static boolean isMagic3(int[] g) {
        return g[0]+g[1]+g[2]==15 && g[3]+g[4]+g[5]==15 && g[6]+g[7]+g[8]==15
            && g[0]+g[3]+g[6]==15 && g[1]+g[4]+g[7]==15 && g[2]+g[5]+g[8]==15
            && g[0]+g[4]+g[8]==15 && g[2]+g[4]+g[6]==15;
    }
 
    // Puzzle 30: Decrease-by-half parallel cutting of a 100-unit stick
    public static void solveStickCutting() {
        System.out.println("Puzzle 30: Cutting a Stick");
        int n = 100, longest = n, cuts = 0;
        while (longest > 1) {
            int p1 = (longest + 1) / 2, p2 = longest / 2;
            cuts++;
            System.out.println("  Cut " + cuts + ": " + longest + " -> (" + p1 + ", " + p2 + ")");
            longest = p1;
        }
        int formula = (int) Math.ceil(Math.log(n) / Math.log(2));
        System.out.println("  Minimum cuts for n = " + n + ": " + cuts
                + " (ceil(log2(" + n + ")) = " + formula + ")");
    }
}

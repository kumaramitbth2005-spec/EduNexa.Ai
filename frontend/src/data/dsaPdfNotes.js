// Structured Handwritten-PDF Study Notes & 5-Step Guided Preparation Patterns for DSA Studio
// Authored from the 4-Page Handwritten DSA Notes (Time/Space Complexity, Recursion Trees, Mind-Map, Arrays, Arrays Utility, == vs equals, ArrayList)

export const DSA_PREPARATION_STEPS = [
  { id: 1, short: 'Notes & Diagrams', title: 'Step 1: Handwritten Notes & Visual Breakdown' },
  { id: 2, short: 'Rules & Traps', title: 'Step 2: Complexity, Memory & Common Traps' },
  { id: 3, short: 'Code & Dry Run', title: 'Step 3: Multi-Language Code, Methods & Dry Run' },
  { id: 4, short: 'Pattern Recall', title: 'Step 4: Recognition Template & Quick Concept Check' },
  { id: 5, short: 'Practice & Master', title: 'Step 5: Guided LeetCode Queue & Mastery' },
];

// Fallback modules list if backend is waking up
export const DSA_FALLBACK_MODULES = [
  { id: 1, title: 'Programming Foundations', description: 'DSA Master Mind-Map: Array/For-Loop vs Recursion roadmap & data structure hierarchy' },
  { id: 2, title: 'Time and Space Complexity', description: 'Big-O / Theta / Omega notation, loop tracing (i-vi), auxiliary space & recursion trees' },
  { id: 3, title: 'Arrays and Strings', description: 'Contiguous memory (int/char), Stack vs Heap, Arrays.*, == vs equals, ArrayList & Two Pointers' },
  { id: 4, title: 'Recursion and Backtracking', description: 'Recursion trees (2^n, 3^n), call stack space, base cases & backtracking templates' },
  { id: 5, title: 'Searching and Sorting', description: 'Binary search variants, merge sort, quick sort & custom comparators' },
  { id: 6, title: 'Linked Lists', description: 'Singly/doubly lists, pointer reversal & fast-slow cycle detection' },
  { id: 7, title: 'Stack and Queue', description: 'Array & Linked List implementations of Stack and Queue + auxiliary space rules' },
  { id: 8, title: 'Hashing & HashMaps', description: 'Frequency maps, prefix sums & O(1) lookup optimization' },
  { id: 9, title: 'Trees and Binary Trees', description: 'Tree family: Heap (Array), Trie (String), BT/BST/AVL/Red-Black/B+/Splay (Linked nodes)' },
  { id: 10, title: 'Heaps and Priority Queues', description: 'Array-backed binary heaps, top-K elements & heap sort' },
  { id: 11, title: 'Graphs and Traversal', description: 'Adjacency Matrix vs Adjacency List representations with BFS & DFS traversal patterns' },
  { id: 12, title: 'Greedy Algorithms', description: 'Local optima choices, interval scheduling & sorting heuristics' },
  { id: 13, title: 'Dynamic Programming', description: 'Recursion tree to 2D/1D memoization & tabulation (0/1 Knapsack)' },
  { id: 14, title: 'Advanced Problem Solving', description: 'Tries, Bit Manipulation, Disjoint Set Union (DSU) & Segment Trees' },
];

export const DSA_RICH_TOPIC_NOTES = {
  'dsa-mindmap-foundations': {
    moduleId: 1,
    moduleTitle: 'Module 1: Programming Foundations',
    topicId: 'dsa-mindmap-foundations',
    title: 'DSA Master Mind-Map: Array vs Recursion Paths & Core Hierarchy',
    order: 1,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 2–3 • Core DSA Roadmap',
    overview:
      'Every Data Structure and Algorithm in coding interviews grows out of two foundational pillars shown in your notes: Iterative Array / For-Loop structures and Recursive Tree / State-Space exploration.',
    importance:
      'Instead of memorizing 500 disconnected algorithms, seeing how Heap is just an Array-backed Tree, Trie is a String Tree, and DP is a cached Recursion Tree gives you a clear blueprint for every interview problem.',
    conceptEnglish:
      'Two main preparation paths connect all topics: (1) Array + For-Loop Path -> 2D Array, String, HashMap/HashSet, ArrayList, Binary Search, Sorting, Stack, Queue, Heap, Heap Sort. (2) Recursion Path -> Tree (DFS/BFS), Graph (DFS/BFS), Backtracking, Dynamic Programming (DP), Divide & Conquer, and Greedy Algorithms.',
    conceptHindi:
      'पूरे DSA को दो मुख्य रास्तों से समझा जा सकता है: पहला Array और For-Loop रास्ता (2D Array, String, HashMap, ArrayList, Binary Search, Sorting, Stack, Queue, Heap), और दूसरा Recursion रास्ता (Tree, Graph DFS/BFS, Backtracking, DP, Divide & Conquer)।',
    complexity: { time: 'Framework Guide', space: 'Core Foundations', bestCase: 'O(1)', worstCase: 'O(2^n)' },
    visualNotes: [
      {
        heading: 'Two Pillars From Handwritten Notes (Page 2)',
        kind: 'split-cards',
        cards: [
          {
            title: 'Pillar 1: Array + For Loop Path',
            color: 'primary',
            items: [
              '1. 2D Array (Matrices & Grids)',
              '2. String (Char Sequences)',
              '3. HashMap / HashSet (Fast Lookup)',
              '4. ArrayList (Dynamic Array)',
              '5. Binary Search (O(log n) Sorted Search)',
              '6. Sorting (Merge / Quick / Arrays.sort)',
              '7. Stack (Array or LinkedList)',
              '8. Queue (Array or LinkedList)',
              '9. Heap & Heap Sort (Array-backed Tree)',
            ],
          },
          {
            title: 'Pillar 2: Recursion & Exploration Path',
            color: 'indigo',
            items: [
              '1. Tree -> DFS (Pre/In/Post) & BFS (Level Order)',
              '2. Graph -> DFS & BFS (Matrix or List)',
              '3. Backtracking (Choose -> Explore -> Unchoose)',
              '4. D.P. (Dynamic Programming — Memoized Tree)',
              '5. Divide & Conquer (Merge Sort / Quick Sort)',
              '6. Greedy Algorithms (Optimal Local Step)',
            ],
          },
        ],
      },
      {
        heading: 'How Data Structures Are Implemented Under the Hood (Page 3)',
        kind: 'key-value-table',
        headers: ['Data Structure', 'Underlying Implementation', 'Variants / Notes'],
        rows: [
          ['Tree (via Array)', 'Contiguous Array indices (2i+1, 2i+2)', 'Heap (Min-Heap / Max-Heap)'],
          ['Tree (via String)', 'Character-indexed branching', 'Trie (Prefix Tree)'],
          ['Tree (via List / Nodes)', 'Pointer-linked TreeNode objects', 'Binary Tree, BST, AVL, Red-Black, B+, Splay'],
          ['Graph', '2D Array OR Array of Lists', 'Adjacency Matrix (dense) & Adjacency List (sparse)'],
          ['Stack (LIFO)', 'Array OR Linked List', 'Push / Pop in O(1)'],
          ['Queue (FIFO)', 'Array (Circular) OR Linked List', 'Enqueue / Dequeue in O(1)'],
        ],
      },
    ],
    dryRun: {
      input: 'Choosing the right DS when reading a new LeetCode problem',
      steps: [
        { step: 1, state: 'Linear index / sorted data?', explanation: 'Follow Pillar 1: For-Loop, Two Pointers, Binary Search, or HashMap.' },
        { step: 2, state: 'Choices / subsets / paths?', explanation: 'Follow Pillar 2: Recursion Tree -> Backtracking or DP if subproblems repeat.' },
        { step: 3, state: 'Hierarchical / network links?', explanation: 'Build Tree or Graph (Adjacency List) and apply DFS or BFS.' },
        { step: 4, state: 'Need Top-K or min/max dynamically?', explanation: 'Use Array-backed Heap (PriorityQueue in Java).' },
      ],
      output: 'Immediate pattern selection within 30 seconds of reading a problem.',
    },
    codeImplementations: {
      java: `// Java Quick Reference: Pillar 1 (Array) + Pillar 2 (Recursion)
import java.util.*;

public class DsaMindMapDemo {
    // Pillar 1: Iterative Array Traversal (For Loop) - O(n) Time, O(1) Space
    public static int maxInArray(int[] arr) {
        int maxVal = arr[0];
        for (int i = 1; i < arr.length; i++) {
            maxVal = Math.max(maxVal, arr[i]);
        }
        return maxVal;
    }

    // Pillar 2: Recursive Tree / Array Reduction - O(n) Time, O(n) Stack Space
    public static int maxRecursive(int[] arr, int idx) {
        if (idx == arr.length - 1) return arr[idx];
        return Math.max(arr[idx], maxRecursive(arr, idx + 1));
    }

    public static void main(String[] args) {
        int[] nums = {10, 40, 20, 60, 30};
        System.out.println("Iterative Max: " + maxInArray(nums));
        System.out.println("Recursive Max: " + maxRecursive(nums, 0));
    }
}`,
      cpp: `// C++ Foundation Demo
#include <vector>
#include <algorithm>
int maxInArray(const std::vector<int>& arr) {
    int m = arr[0];
    for (int x : arr) m = std::max(m, x);
    return m;
}`,
      python: `# Python Foundation Demo
def max_in_array(arr):
    m = arr[0]
    for x in arr:
        m = max(m, x)
    return m`,
      javascript: `// JS Foundation Demo
function maxInArray(arr) {
  let m = arr[0];
  for (let i = 1; i < arr.length; i++) m = Math.max(m, arr[i]);
  return m;
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'for (int i = 1; i < arr.length; i++)', explanation: 'Pillar 1 uses iterative indexing over contiguous Array memory with O(1) extra space.' },
      { lineOrBlock: 'if (idx == arr.length - 1)', explanation: 'Pillar 2 always requires a clear base case before branching recursively.' },
    ],
    commonMistakes: [
      'Jumping straight into Trees or Graphs without mastering For-Loops, Arrays, HashMaps, and Recursion basics first.',
      'Confusing Tree implementations: Heap uses an Array, Trie indexes Strings, while BST/AVL/Red-Black use Linked Node pointers.',
    ],
    preparationPattern: {
      ruleTitle: '5-Phase Mastery Sequence (Recommended Study Order)',
      template: 'Phase 1: Complexity (Time/Space) -> Phase 2: Array & ArrayList -> Phase 3: HashMap / Stack / Queue -> Phase 4: Recursion & Backtracking -> Phase 5: Trees, Graphs & DP',
      recallQuiz: [
        { q: 'Which underlying structure is a Heap typically implemented with?', a: 'An Array (Contiguous memory with parent at (i-1)/2 and children at 2i+1, 2i+2) — from PDF Page 3.' },
        { q: 'Which two representations are standard for Graphs?', a: 'Adjacency Matrix (O(V^2) space) and Adjacency List (O(V+E) space) — from PDF Page 3.' },
        { q: 'Name the 3 Tree types listed under String and List implementations in Page 3.', a: 'String -> Trie; List -> Binary Tree, BST, AVL, Red-Black, B+, Splay.' },
      ],
    },
    practiceProblems: [
      { title: 'Running Sum of 1d Array (LeetCode 1480)', difficulty: 'Easy', platform: 'LeetCode 1480', link: 'https://leetcode.com/problems/running-sum-of-1d-array/' },
      { title: 'Fibonacci Number (Iterative & Recursive)', difficulty: 'Easy', platform: 'LeetCode 509', link: 'https://leetcode.com/problems/fibonacci-number/' },
      { title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', platform: 'LeetCode 208', link: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
    ],
    summary: 'Master the Array/For-Loop branch first, then the Recursion branch—every advanced data structure (Heap, Trie, Graph, DP) is built cleanly on top of them.',
  },

  'big-o-notation-analysis': {
    pdfSourceTag: 'PDF Page 1–2 • Time Complexity & Loop Tracing',
    visualNotes: [
      {
        heading: '1. Complexity Growth Order (Fastest to Slowest — Page 1)',
        kind: 'key-value-table',
        headers: ['Notation', 'Growth Name', 'Behavior as Input (n) Grows'],
        rows: [
          ['O(1)', 'Constant', 'Always 1 step regardless of input size'],
          ['O(log n)', 'Logarithmic', 'Halves/divides search space each step (log₂ 16 = 4, log₂ 2¹⁰ = 10, log₂ 2¹⁰⁰⁰ = 1000)'],
          ['O(n)', 'Linear', 'Direct 1-to-1 single pass proportional to n'],
          ['O(n log n)', 'Linearithmic', 'n steps each doing log n work (Merge Sort / Quick Sort)'],
          ['O(n²), O(n³)...', 'Quadratic / Polynomial', 'Nested loops (n × n comparisons)'],
          ['O(cⁿ) e.g. 2ⁿ, 3ⁿ', 'Exponential', 'Recursive branching doubles/triples per level (2⁰, 2¹, 2², 2³...)'],
          ['O(n!)', 'Factorial', 'All permutations explosion'],
        ],
      },
      {
        heading: '2. Three Asymptotic Notations (Page 1)',
        kind: 'key-value-table',
        headers: ['Case Type', 'Notation', 'Symbol', 'Interview Focus'],
        rows: [
          ['Worst Case', 'Big-O Notation', 'O( )', 'PRIMARY FOCUS — guarantees upper bound runtime'],
          ['Average Case', 'Theta Notation', 'Θ( )', 'Tight bound / expected runtime'],
          ['Best Case', 'Omega Notation', 'Ω( )', 'Lower bound / fastest possible input'],
        ],
      },
      {
        heading: '3. Solved Loop Tracing Examples (Page 1 Examples i–vi)',
        kind: 'key-value-table',
        headers: ['Ex', 'Loop Structure', 'Time Complexity', 'Key Explanation & Trap Warning'],
        rows: [
          ['(i)', 'for (i = 1; i <= n; i++)', 'O(n)', 'Increments by +1 from 1 to n -> n iterations'],
          ['(ii)', 'for (i=1..n; i++) { for (j=1..n; j++) }', 'O(n²)', 'Outer O(n) × Inner O(n) = O(n²)'],
          ['(iii)', 'for (i = 1; i <= n; i *= 2)', 'O(log n)', 'Doubles each step (1, 2, 4, 8...) -> log₂(n) steps'],
          ['(iv)', 'for (i = 0; i <= n; i *= 5)', 'INFINITE LOOP ⚠️ (✗ not log n)', 'TRAP FROM PDF: Starting at i = 0 means 0 * 5 = 0 forever! Starting at i = 1 gives O(log₅ n) = O(log n).'],
          ['(v)', 'for (i=1..n; i++) { for (j=1..n; j *= 2) }', 'O(n log n)', 'Outer O(n) × Inner O(log n) = O(n log n)'],
          ['(vi)', 'for (i=1..n; i++) { for (j=1..n; j++) }', 'O(n²)', 'Full n × n matrix/pair traversal'],
        ],
      },
    ],
    preparationPattern: {
      ruleTitle: '4-Step Complexity Evaluation Rule',
      template: '1) Count dominant loop/branch -> 2) Multiply nested loops, add sequential loops -> 3) Check i=0 infinite loop traps on *= updates -> 4) Drop constants & lower terms for Worst-Case O().',
      recallQuiz: [
        { q: 'Why did Example (iv) `for (int i = 0; i <= n; i *= 5)` have an X over O(log n) in the notes?', a: 'Because initializing i = 0 makes i * 5 = 0 on every step, causing an infinite loop! Only when i >= 1 does i *= 5 give O(log n).' },
        { q: 'If n = 1000, roughly how many steps does O(log₂ n) take vs O(n)?', a: 'Only ~10 operations (since 2¹⁰ = 1024), compared to 1,000 operations for O(n)!' },
        { q: 'Which notation measures Worst Case vs Average Case vs Best Case?', a: 'Worst Case = Big-O O(), Average Case = Theta Θ(), Best Case = Omega Ω().' },
      ],
    },
  },

  'space-complexity-auxiliary': {
    moduleId: 2,
    moduleTitle: 'Module 2: Time and Space Complexity',
    topicId: 'space-complexity-auxiliary',
    title: 'Space Complexity, Auxiliary Space & Recursion Trees (2ⁿ / 3ⁿ)',
    order: 2,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 2 • Space Complexity & Recursion Tree',
    overview:
      'Space Complexity measures total memory consumed by a program. Interviews specifically focus on Auxiliary Space (extra space allocated beyond input), distinguishing In-Place O(1) algorithms from Out-Place algorithms.',
    importance:
      'Understanding which data structures count as extra space—including implicit Recursion Call Stack frames—stops unexpected Memory Limit Exceeded (MLE) errors and sharpens In-Place vs Out-Place trade-offs.',
    conceptEnglish:
      'Auxiliary Space = Extra space created by variables, Arrays, Strings, Stack (explicit or recursion stack frames), Queue, HashMap, or HashSet. In-place algorithms solve the task in O(1) extra space (e.g., swapping elements directly in input array), whereas Out-place algorithms allocate additional containers of size O(n).',
    conceptHindi:
      'Space Complexity में मुख्य ध्यान Auxiliary Space (Extra Space) पर होता है। Variables O(1) स्थान लेते हैं, जबकि नया Array, String, Stack, Queue, HashMap, HashSet या Recursion Call Stack अतिरिक्त मेमोरी (O(n)) खर्च करते हैं।',
    complexity: { time: 'O(2ⁿ) exponential tree example', space: 'O(n) stack depth / O(1) in-place', bestCase: 'O(1)', worstCase: 'O(n)' },
    visualNotes: [
      {
        heading: '7 Sources of Extra Space & In-Place vs Out-Place (PDF Page 2)',
        kind: 'split-cards',
        cards: [
          {
            title: 'Extra Space Components (Boxed List)',
            color: 'primary',
            items: [
              'i) Variable (int, boolean, pointers -> O(1))',
              'ii) Array (new int[n] -> O(n))',
              'iii) String / StringBuilder (O(n))',
              'iv) Stack (Explicit Stack or Recursion Call Stack)',
              'v) Queue (BFS Queue -> O(n))',
              'vi) HashMap (Key-Value frequencies -> O(n))',
              'vii) HashSet (Unique items tracking -> O(n))',
            ],
          },
          {
            title: 'In-Place vs Out-Place Execution',
            color: 'indigo',
            items: [
              'In-Place: Modifies input directly with O(1) Auxiliary Space (e.g., Reverse Array, Two Pointers).',
              'Out-Place: Creates new Array / HashMap / Recursion stack requiring O(n) Auxiliary Space (e.g., Merge Sort).',
              'Formula: Total Space = Input Space + Auxiliary (Extra) Space.',
            ],
          },
        ],
      },
      {
        heading: 'Exponential Recursion Tree Growth (Cⁿ -> 2ⁿ / 3ⁿ — PDF Page 2)',
        kind: 'key-value-table',
        headers: ['Tree Level', 'Nodes Count (2-Branch)', 'Nodes Count (3-Branch)', 'Notes'],
        rows: [
          ['Level 0 (Root, e.g. f(5))', '2⁰ = 1', '3⁰ = 1', 'Initial recursive call'],
          ['Level 1 (f(4), f(3))', '2¹ = 2', '3¹ = 3', 'Each call splits into c subproblems'],
          ['Level 2 (f(3), f(2), ...)', '2² = 4', '3² = 9', 'Repeated overlapping subproblems appear!'],
          ['Level 3', '2³ = 8', '3³ = 27', 'Grows exponentially until base case 0/1'],
          ['Total Work / Space', 'Time: O(2ⁿ), Stack: O(n)', 'Time: O(3ⁿ), Stack: O(n)', 'Stack height = max depth O(n), even when total time is O(2ⁿ)'],
        ],
      },
    ],
    dryRun: {
      input: 'Fibonacci f(5) naive recursion tree vs iterative O(1) variables',
      steps: [
        { step: 1, state: 'Level 0: f(5)', explanation: 'Branches into f(4) and f(3) (2¹ = 2 calls)' },
        { step: 2, state: 'Level 1 -> Level 2', explanation: 'f(4) splits to f(3),f(2); f(3) splits to f(2),f(1) (2² = 4 calls)' },
        { step: 3, state: 'Stack Depth vs Nodes', explanation: 'DFS executes one root-to-leaf path at a time -> max stack frames = O(n), total calls = O(2ⁿ)' },
        { step: 4, state: 'Optimize with DP / Variables', explanation: 'Cache states in Array (O(n) space) or 2 variables a, b (O(1) in-place auxiliary space)!' },
      ],
      output: 'Naive Time O(2ⁿ), Stack O(n) -> Optimized Time O(n), Auxiliary Space O(1)',
    },
    codeImplementations: {
      java: `// Java: O(2^n) Recursion Tree vs O(1) In-Place Auxiliary Space
public class SpaceComplexityDemo {
    // 1. Exponential Time O(2^n), Auxiliary Stack Space O(n)
    public static int fibRecursive(int n) {
        if (n <= 1) return n;
        return fibRecursive(n - 1) + fibRecursive(n - 2);
    }

    // 2. Out-Place Array Space O(n), Time O(n)
    public static int fibWithArray(int n) {
        if (n <= 1) return n;
        int[] dp = new int[n + 1]; // Extra Array space O(n)
        dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }

    // 3. Variable-Only (In-Place Aux Space O(1)), Time O(n)
    public static int fibVariables(int n) {
        if (n <= 1) return n;
        int prev2 = 0, prev1 = 1; // Only scalar variables -> O(1) Aux Space
        for (int i = 2; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
      cpp: `// C++ O(1) Auxiliary Space vs O(n) Extra Array
int fibVariables(int n) {
    if (n <= 1) return n;
    int a = 0, b = 1;
    for (int i = 2; i <= n; ++i) {
        int c = a + b;
        a = b; b = c;
    }
    return b;
}`,
      python: `# Python O(1) Auxiliary Space
def fib_variables(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
      javascript: `// JS O(1) Auxiliary Space
function fibVariables(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'int[] dp = new int[n + 1];', explanation: 'Allocates an auxiliary Array on heap -> Out-Place O(n) space.' },
      { lineOrBlock: 'int prev2 = 0, prev1 = 1;', explanation: 'Allocates only scalar variables -> O(1) In-Place auxiliary space.' },
    ],
    commonMistakes: [
      'Claiming recursive solutions have O(1) space just because you didn’t declare an array—every active recursive frame lives on the Call Stack (O(depth))!',
      'Confusing Input array size with Auxiliary (extra) space.',
    ],
    preparationPattern: {
      ruleTitle: 'Space Complexity & Aux Space Audit Pattern',
      template: 'Check all 7 extra-space allocations: Variables (O(1)) | Array/String/HashMap/HashSet/Queue/Stack (O(n)) | Recursion Depth (O(h) or O(n)).',
      recallQuiz: [
        { q: 'List all 7 extra space sources shown in the Space Complexity box on Page 2.', a: 'Variable, Array, String, Stack, Queue, HashMap, and HashSet.' },
        { q: 'What is the maximum recursion stack space for an O(2ⁿ) binary recursion tree of height n?', a: 'O(n) — because DFS explores one branch down to leaf depth n at a time, not all 2ⁿ nodes simultaneously!' },
      ],
    },
    practiceProblems: [
      { title: 'Climbing Stairs', difficulty: 'Easy', platform: 'LeetCode 70', link: 'https://leetcode.com/problems/climbing-stairs/' },
      { title: 'Reverse String (In-Place O(1) Aux Space)', difficulty: 'Easy', platform: 'LeetCode 344', link: 'https://leetcode.com/problems/reverse-string/' },
      { title: 'Subsets (2ⁿ Recursion Tree)', difficulty: 'Medium', platform: 'LeetCode 78', link: 'https://leetcode.com/problems/subsets/' },
    ],
    summary: 'Distinguish Input Space from Auxiliary (Extra) Space. Whenever a recursion tree has overlapping nodes (O(2ⁿ)), flatten it with DP arrays (O(n)) or variables (O(1)).',
  },

  'arrays-memory-and-utilities': {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'arrays-memory-and-utilities',
    title: 'Arrays Memory Model, Declarations, == vs equals & Arrays Methods',
    order: 1,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 3–4 • Array Internals & Java Utilities',
    overview:
      'An Array is a static, fixed-size container storing homogeneous elements in contiguous memory locations—giving O(1) direct random access by multiplying element index × byte size.',
    importance:
      'Mastering Stack vs Heap references, == vs .equals(), and all 10 java.util.Arrays helper methods eliminates bugs in comparisons, deep copies, sorting, and binary search during Java interviews.',
    conceptEnglish:
      'Key properties: (i) Contiguous memory location -> int takes 4 bytes (addresses 100, 104, 108...), char takes 2 bytes (addresses 100, 102, 104...); (ii) Similar data type only; (iii) Fixed size; (iv) Static in nature. Declare either via Literal int[] arr1 = {10, 20, 30}; or new keyword int[] arr2 = new int[5]; (Stack holds reference, Heap stores elements).',
    conceptHindi:
      'Array लगातार (contiguous) मेमोरी में एक ही प्रकार के डेटा को fixed size में स्टोर करता है। int 4 bytes और char 2 bytes लेता है। Non-primitive में == reference (address) चेक करता है, जबकि .equals() / Arrays.equals() value चेक करता है।',
    complexity: { time: 'O(1) access • O(n log n) Arrays.sort • O(log n) Arrays.binarySearch', space: 'O(n) heap allocation', bestCase: 'O(1)', worstCase: 'O(n log n)' },
    visualNotes: [
      {
        heading: '1. Contiguous Memory Address Layout (PDF Page 3)',
        kind: 'split-cards',
        cards: [
          {
            title: 'int[] arr (4 bytes per element)',
            color: 'primary',
            items: [
              'Index 0 (Addr 100..103): 10',
              'Index 1 (Addr 104..107): 20',
              'Index 2 (Addr 108..111): 30',
              'Index 3 (Addr 112..115): 40',
              'Index 4 (Addr 116..119): 50',
              'Index 5 (Addr 120..123): 60',
              'Address formula: Base + index × 4',
            ],
          },
          {
            title: 'char[] arr1 (2 bytes per element in Java)',
            color: 'indigo',
            items: [
              "Index 0 (Addr 100..101): 'a'",
              "Index 1 (Addr 102..103): 'b'",
              "Index 2 (Addr 104..105): 'd'",
              "Index 3 (Addr 106..107): 'e'",
              "Index 4 (Addr 108..109): 'g'",
              'Address formula: Base + index × 2',
            ],
          },
        ],
      },
      {
        heading: '2. == vs .equals() Interview Rule (PDF Page 4)',
        kind: 'key-value-table',
        headers: ['Comparison Operator', 'Primitive Data Types (int, char)', 'Non-Primitive Objects / Arrays'],
        rows: [
          ['==', 'Checks actual VALUE (e.g. 10 == 10 is true)', 'Checks MEMORY REFERENCE / address (two distinct arrays return false!)'],
          ['.equals() / Arrays.equals()', 'N/A on primitives', 'Checks actual CONTENT / VALUES (Arrays.equals(a, b) compares elements)'],
        ],
      },
      {
        heading: '3. All 10 java.util.Arrays Utility Methods (PDF Page 3–4)',
        kind: 'key-value-table',
        headers: ['#', 'Method Signature', 'What It Does & Time Complexity'],
        rows: [
          ['i', 'Arrays.toString(array)', 'Returns printable string like "[10, 20, 30]" for 1D arrays — O(n)'],
          ['ii', 'Arrays.deepToString(array)', 'Prints nested / 2D arrays cleanly — O(rows × cols)'],
          ['iii', 'Arrays.copyOf(array, newLength)', 'Creates a resized copy of the array — O(n)'],
          ['iv', 'Arrays.copyOfRange(array, from, to)', 'Slices subarray [from, to) exclusive of `to` — O(k)'],
          ['v', 'Arrays.equals(array1, array2)', 'Compares 1D array values element-by-element — O(n)'],
          ['vi', 'Arrays.deepEquals(array1, array2)', 'Compares nested / 2D arrays deeply — O(n)'],
          ['vii', 'Arrays.sort(array)', 'Sorts primitives (Dual-Pivot Quicksort) / objects (TimSort) — O(n log n)'],
          ['viii', 'Arrays.binarySearch(array, key)', 'Searches SORTED array in O(log n), returns negative insertion point if missing'],
          ['ix', 'Arrays.fill(array, value)', 'Fills every index with given default value (e.g. -1 for DP!) — O(n)'],
          ['x', 'Arrays.parallelSort(array)', 'Multi-threaded merge sort using ForkJoinPool for large arrays'],
        ],
      },
    ],
    dryRun: {
      input: 'int[] a = {30, 10, 20}; int[] b = {30, 10, 20};',
      steps: [
        { step: 1, state: 'Stack vs Heap', explanation: 'a points to Heap@1000, b points to Heap@2000 (different contiguous memory blocks)' },
        { step: 2, state: 'a == b', explanation: 'Returns FALSE because Heap@1000 != Heap@2000 (checks reference!)' },
        { step: 3, state: 'Arrays.equals(a, b)', explanation: 'Returns TRUE because element values [30,10,20] match!' },
        { step: 4, state: 'Arrays.sort(a) -> Arrays.binarySearch(a, 20)', explanation: 'Sorts a to [10, 20, 30], then binarySearch returns index 1.' },
      ],
      output: 'Always use Arrays.equals(a, b) for array values, and sort before Arrays.binarySearch.',
    },
    codeImplementations: {
      java: `// Java Arrays Declaration, Stack/Heap References, == vs equals & Arrays Methods
import java.util.Arrays;

public class ArraysNotesDemo {
    public static void main(String[] args) {
        // i) Array literal vs ii) Using new keyword
        int[] arr1 = {30, 10, 20};
        int[] arr2 = new int[3];
        Arrays.fill(arr2, 5); // [5, 5, 5]

        int[] copy = Arrays.copyOf(arr1, arr1.length);
        System.out.println("arr1 == copy (reference): " + (arr1 == copy));          // false
        System.out.println("Arrays.equals (value):    " + Arrays.equals(arr1, copy)); // true

        Arrays.sort(arr1); // [10, 20, 30]
        System.out.println("Sorted 1D: " + Arrays.toString(arr1));
        System.out.println("Index of 20: " + Arrays.binarySearch(arr1, 20)); // 1

        int[] slice = Arrays.copyOfRange(arr1, 0, 2); // [10, 20]
        int[][] grid1 = {{1, 2}, {3, 4}};
        int[][] grid2 = {{1, 2}, {3, 4}};
        System.out.println("2D Print: " + Arrays.deepToString(grid1));
        System.out.println("2D DeepEquals: " + Arrays.deepEquals(grid1, grid2)); // true
    }
}`,
      cpp: `// C++ Array & std::sort / binary_search
#include <iostream>
#include <vector>
#include <algorithm>
int main() {
    std::vector<int> arr = {30, 10, 20};
    std::sort(arr.begin(), arr.end());
    bool found = std::binary_search(arr.begin(), arr.end(), 20);
    return 0;
}`,
      python: `# Python List & Bisect
import bisect
arr = sorted([30, 10, 20])
idx = bisect.bisect_left(arr, 20)`,
      javascript: `// JS Array Sort & Slice
const arr = [30, 10, 20];
arr.sort((a, b) => a - b); // Numeric sort!
const slice = arr.slice(0, 2);`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'arr1 == copy', explanation: 'Returns false because == compares object references on the Stack for non-primitives.' },
      { lineOrBlock: 'Arrays.equals(arr1, copy)', explanation: 'Returns true because Arrays.equals inspects the actual Heap values index-by-index.' },
      { lineOrBlock: 'Arrays.binarySearch(arr1, 20)', explanation: 'Requires arr1 to be sorted first! Without sorting, result is undefined.' },
    ],
    commonMistakes: [
      'Calling a.equals(b) directly on Java arrays: arrays inherit Object.equals(), which still checks reference! Always use Arrays.equals(a, b) or Arrays.deepEquals(a, b) for 2D.',
      'Calling Arrays.binarySearch(arr, key) without sorting `arr` first.',
      'Thinking int and char arrays advance by the same byte stride (int = 4 bytes, char in Java = 2 bytes).',
    ],
    preparationPattern: {
      ruleTitle: 'Array Problem Preparation Pattern',
      template: 'Know fixed-size memory stride -> Prefer Stack variables for O(1) pointers -> Sort or use Arrays.fill / copyOfRange cleanly -> Never compare arrays with ==.',
      recallQuiz: [
        { q: 'If int[] arr starts at memory address 100, what address is arr[4] at?', a: '100 + 4 × 4 = 116 (each int takes 4 bytes — from PDF Page 3 diagram).' },
        { q: 'Why does int[] a = {1,2}; int[] b = {1,2}; evaluate `a == b` as false?', a: 'Because `==` on non-primitives compares Heap references, not values. Use Arrays.equals(a, b)!' },
        { q: 'What is the difference between Arrays.toString() and Arrays.deepToString()?', a: 'toString formats 1D arrays, whereas deepToString recursively formats multidimensional arrays (like int[][]).' },
      ],
    },
    practiceProblems: [
      { title: 'Contains Duplicate (Sorting / Set)', difficulty: 'Easy', platform: 'LeetCode 217', link: 'https://leetcode.com/problems/contains-duplicate/' },
      { title: 'Merge Sorted Array', difficulty: 'Easy', platform: 'LeetCode 88', link: 'https://leetcode.com/problems/merge-sorted-array/' },
      { title: 'Binary Search', difficulty: 'Easy', platform: 'LeetCode 704', link: 'https://leetcode.com/problems/binary-search/' },
    ],
    summary: 'Arrays give O(1) indexed access thanks to contiguous fixed-byte layout (int=4B, char=2B). Always distinguish == (reference) from Arrays.equals() (content).',
  },

  'arraylist-dynamic-array': {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'arraylist-dynamic-array',
    title: 'ArrayList (Dynamic Array) — Internals & 12 Essential Methods',
    order: 2,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 4 • Dynamic Array (ArrayList)',
    overview:
      'Unlike fixed-size static arrays, Java’s ArrayList grows and shrinks dynamically at runtime while still keeping O(1) amortized random access via get(index) and set(index, val).',
    importance:
      'Almost every dynamic coding interview output (resizing lists, 2D adjacency lists, Pascal triangle, subsets/permutations) relies directly on ArrayList methods and understanding O(1) vs O(n) shifts.',
    conceptEnglish:
      'Syntax: ArrayList<Type> list = new ArrayList<>(); Note that Type must be a Wrapper Class (Integer, String, Character), not primitive int. Internally backed by a resizable Object[] array (grows ~1.5x when full).',
    conceptHindi:
      'ArrayList एक Dynamic Array है जिसका साइज़ रनटाइम पर अपने आप बढ़ता-घटता है। इसमें primitive नहीं बल्कि Wrapper Type (<Integer>, <String>) उपयोग होता है। अंत में जोड़ना O(1) और बीच से हटाना/जोड़ना O(n) होता है।',
    complexity: { time: 'get/set/add(end): O(1) • add(idx)/remove(idx)/contains/indexOf: O(n)', space: 'O(n) dynamic capacity', bestCase: 'O(1)', worstCase: 'O(n)' },
    visualNotes: [
      {
        heading: 'All 12 Essential ArrayList Methods From PDF Page 4',
        kind: 'key-value-table',
        headers: ['#', 'Method', 'Behavior (From Notes)', 'Time Complexity'],
        rows: [
          ['i', 'add(element)', 'Appends element at the end of list', 'O(1) amortized'],
          ['ii', 'add(index, element)', 'Inserts at `index` & shifts remaining right', 'O(n)'],
          ['iii', 'get(index)', 'Returns element at `index`', 'O(1)'],
          ['iv', 'set(index, element)', 'Replaces existing value at `index`', 'O(1)'],
          ['v', 'remove(index)', 'Deletes element at `index` & shifts left', 'O(n)'],
          ['vi', 'size()', 'Returns total current elements (not capacity)', 'O(1)'],
          ['vii', 'clear()', 'Removes all elements from list', 'O(n)'],
          ['viii', 'contains(element)', 'Returns true if element exists', 'O(n)'],
          ['ix', 'isEmpty()', 'Returns true when size() == 0', 'O(1)'],
          ['x', 'indexOf(element)', 'Returns FIRST occurrence index, otherwise -1', 'O(n)'],
          ['xi', 'lastIndexOf(element)', 'Returns LAST occurrence index, otherwise -1', 'O(n)'],
          ['xii', 'toArray()', 'Converts ArrayList into a standard array', 'O(n)'],
        ],
      },
    ],
    dryRun: {
      input: 'ArrayList<Integer> list = new ArrayList<>(); add(10), add(20), add(10), add(1, 99)',
      steps: [
        { step: 1, state: '[10, 20, 10]', explanation: 'Three add(elem) calls append sequentially in O(1) each.' },
        { step: 2, state: 'add(1, 99) -> [10, 99, 20, 10]', explanation: 'Shifts [20, 10] one position right (O(n)).' },
        { step: 3, state: 'indexOf(10) vs lastIndexOf(10)', explanation: 'indexOf(10) returns 0; lastIndexOf(10) returns 3.' },
        { step: 4, state: 'remove(1) -> [10, 20, 10]', explanation: 'Removes index 1 (99) and shifts remaining left.' },
      ],
      output: 'indexOf(500) returns -1; list.toArray(new Integer[0]) converts cleanly back to array.',
    },
    codeImplementations: {
      java: `// Java ArrayList: All 12 Methods Demonstration
import java.util.*;

public class ArrayListNotesDemo {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();

        list.add(10);          // i) add(element)
        list.add(20);
        list.add(10);
        list.add(1, 15);       // ii) add(index, element) -> [10, 15, 20, 10]

        System.out.println("get(1): " + list.get(1));          // iii) 15
        list.set(1, 99);                                       // iv) set -> [10, 99, 20, 10]
        System.out.println("indexOf(10): " + list.indexOf(10));         // x) 0
        System.out.println("lastIndexOf(10): " + list.lastIndexOf(10)); // xi) 3
        System.out.println("indexOf(777): " + list.indexOf(777));       // -1 (not found)
        System.out.println("contains(99): " + list.contains(99));       // viii) true

        list.remove(1);                                        // v) removes 99 -> [10, 20, 10]
        System.out.println("size(): " + list.size());          // vi) 3
        Integer[] arr = list.toArray(new Integer[0]);          // xii) toArray()
        System.out.println("Converted array: " + Arrays.toString(arr));

        list.clear();                                          // vii) empties list
        System.out.println("isEmpty(): " + list.isEmpty());    // ix) true
    }
}`,
      cpp: `// C++ std::vector (Dynamic Array equivalent)
#include <vector>
std::vector<int> v = {10, 20};
v.push_back(30);
v.insert(v.begin() + 1, 15);
v.erase(v.begin() + 1);`,
      python: `# Python Dynamic List
lst = [10, 20, 10]
lst.insert(1, 15)
idx = lst.index(10)
lst.pop(1)`,
      javascript: `// JS Dynamic Array
const list = [10, 20, 10];
list.splice(1, 0, 15);
const first = list.indexOf(10);
const last = list.lastIndexOf(10);`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'list.indexOf(777)', explanation: 'Returns -1 when element does not exist—never throws an exception.' },
      { lineOrBlock: 'list.remove(1)', explanation: 'Watch out on ArrayList<Integer>: remove(int) removes BY INDEX, whereas remove(Integer.valueOf(1)) removes BY VALUE!' },
      { lineOrBlock: 'list.toArray(new Integer[0])', explanation: 'Converts dynamic ArrayList into a typed fixed array cleanly.' },
    ],
    commonMistakes: [
      'Calling list.remove(10) expecting value 10 to be removed — in Java remove(int index) treats 10 as an INDEX and throws IndexOutOfBoundsException! Use Integer.valueOf(10) to remove by object.',
      'Repeatedly calling add(0, x) or remove(0) in a loop, which degrades O(n) work into O(n²). Use ArrayDeque for front operations.',
    ],
    preparationPattern: {
      ruleTitle: 'Array vs ArrayList Decision Pattern',
      template: 'Fixed size known & max primitive speed -> int[] Array | Dynamic size / unknown output count / Matrix of varying rows -> ArrayList<Type>.',
      recallQuiz: [
        { q: 'What does list.indexOf(x) return when x is NOT in the ArrayList?', a: 'It returns -1 (while returning the first matching index if found — PDF Page 4).' },
        { q: 'What happens if you pass `list.remove(2)` on an ArrayList<Integer> containing [10, 20, 30]?', a: 'It removes the element at INDEX 2 (value 30), NOT value 2! To remove by value use remove(Integer.valueOf(2)).' },
      ],
    },
    practiceProblems: [
      { title: "Pascal's Triangle", difficulty: 'Easy', platform: 'LeetCode 118', link: 'https://leetcode.com/problems/pascals-triangle/' },
      { title: 'Merge Intervals', difficulty: 'Medium', platform: 'LeetCode 56', link: 'https://leetcode.com/problems/merge-intervals/' },
      { title: 'Concatenation of Array', difficulty: 'Easy', platform: 'LeetCode 1929', link: 'https://leetcode.com/problems/concatenation-of-array/' },
    ],
    summary: 'Master all 12 ArrayList methods, watch out for remove(index) vs remove(Object), and convert dynamically with toArray().',
  },

  'two-pointers-technique': {
    pdfSourceTag: 'Core Array & Search Pattern',
    preparationPattern: {
      ruleTitle: 'Two Pointers Pattern Template',
      template: 'Sort (if needed) -> Initialize left=0, right=n-1 (or slow=0, fast=0) -> Move inward until left >= right -> O(n) Time, O(1) Aux Space.',
      recallQuiz: [
        { q: 'When should Two Pointers use `left < right` vs `left <= right`?', a: 'Use `left < right` when picking two distinct elements (e.g. Two Sum II); use `left <= right` in Binary Search or when processing the middle element once.' },
        { q: 'Why does Two Pointers achieve O(1) space?', a: 'It only allocates two Scalar Variables (left, right) instead of an auxiliary HashMap or Array!' },
      ],
    },
  },

  'recursion-trees-backtracking': {
    moduleId: 4,
    moduleTitle: 'Module 4: Recursion and Backtracking',
    topicId: 'recursion-trees-backtracking',
    title: 'Recursion Trees (2ⁿ / 3ⁿ), Call Stack & Backtracking Pattern',
    order: 1,
    difficulty: 'intermediate',
    pdfSourceTag: 'PDF Page 2 • Recursion Branch & Tree Diagram',
    overview:
      'As mapped on Page 2 of your handwritten notes, Recursion powers Trees, Graphs (DFS), Backtracking, Divide & Conquer, and Dynamic Programming by breaking a problem into smaller self-similar calls.',
    importance:
      'Drawing the Recursion Tree (Level 0: c⁰, Level 1: c¹ ... up to cⁿ) immediately tells you the Time Complexity and reveals overlapping states that turn O(2ⁿ) brute force into O(n) DP.',
    conceptEnglish:
      'Every recursive function needs: (1) Base Case (stop condition so Call Stack doesn’t overflow), (2) Decision / Branching step (e.g. pick vs skip creating 2ⁿ tree, or 3 choices creating 3ⁿ tree), and (3) Backtracking state cleanup (undo choice after child call finishes).',
    conceptHindi:
      'Recursion में Base Case और Decision Tree सबसे जरूरी हैं। यदि हर स्तर पर 2 विकल्प हों तो Time Complexity O(2ⁿ) और 3 विकल्प हों तो O(3ⁿ) होती है। Backtracking में वापसी पर बदलाव को वापस (undo) किया जाता है।',
    complexity: { time: 'O(2ⁿ) / O(3ⁿ) depending on branching factor', space: 'O(n) Recursion Call Stack depth', bestCase: 'O(1)', worstCase: 'O(cⁿ)' },
    visualNotes: [
      {
        heading: 'Recursion Tree Branching & Backtracking Flow (PDF Page 2)',
        kind: 'split-cards',
        cards: [
          {
            title: 'Recursion Branch Map (From Page 2)',
            color: 'primary',
            items: [
              'Tree DFS -> Preorder / Inorder / Postorder',
              'Graph DFS -> Connected Components & Cycles',
              'Backtracking -> Subsets, Permutations, N-Queens',
              'Divide & Conquer -> Merge Sort, Quick Sort',
              'D.P. -> Caching repeated Recursion Tree nodes!',
            ],
          },
          {
            title: '3-Step Backtracking Template',
            color: 'indigo',
            items: [
              '1. Base Case: Record valid path & return',
              '2. Loop / Choice: Make decision -> Recurse deeper',
              '3. Backtrack: Undo decision before trying next option',
            ],
          },
        ],
      },
    ],
    dryRun: {
      input: 'Generate all subsets of nums = [1, 2]',
      steps: [
        { step: 1, state: 'idx=0, path=[]', explanation: 'Branch 1 (Include 1) -> idx=1, path=[1]; Branch 2 (Skip 1) -> idx=1, path=[]' },
        { step: 2, state: 'idx=1 on [1]', explanation: 'Include 2 -> [1,2]; Skip 2 -> [1]' },
        { step: 3, state: 'idx=1 on []', explanation: 'Include 2 -> [2]; Skip 2 -> []' },
      ],
      output: 'All 2² = 4 subsets: [[1, 2], [1], [2], []]',
    },
    codeImplementations: {
      java: `// Java Subsets Backtracking (2^n Recursion Tree)
import java.util.*;

public class SubsetsBacktracking {
    public static void backtrack(int[] nums, int idx, List<Integer> path, List<List<Integer>> res) {
        if (idx == nums.length) {
            res.add(new ArrayList<>(path)); // Copy snapshot into result
            return;
        }
        // Branch 1: Include nums[idx]
        path.add(nums[idx]);
        backtrack(nums, idx + 1, path, res);
        path.remove(path.size() - 1); // Undo / Backtrack!

        // Branch 2: Exclude nums[idx]
        backtrack(nums, idx + 1, path, res);
    }

    public static void main(String[] args) {
        List<List<Integer>> ans = new ArrayList<>();
        backtrack(new int[]{1, 2, 3}, 0, new ArrayList<>(), ans);
        System.out.println("Subsets count (2^3): " + ans.size());
    }
}`,
      cpp: `// C++ Subsets
#include <vector>
void dfs(int i, const std::vector<int>& nums, std::vector<int>& cur, std::vector<std::vector<int>>& out) {
    if (i == nums.size()) { out.push_back(cur); return; }
    cur.push_back(nums[i]);
    dfs(i + 1, nums, cur, out);
    cur.pop_back();
    dfs(i + 1, nums, cur, out);
}`,
      python: `# Python Subsets
def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums):
            res.append(path[:])
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res`,
      javascript: `// JS Subsets
function subsets(nums) {
  const res = [], path = [];
  function dfs(i) {
    if (i === nums.length) { res.push([...path]); return; }
    path.push(nums[i]);
    dfs(i + 1);
    path.pop();
    dfs(i + 1);
  }
  dfs(0);
  return res;
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'res.add(new ArrayList<>(path));', explanation: 'Must clone `path`! Adding `path` directly stores reference which later becomes empty.' },
      { lineOrBlock: 'path.remove(path.size() - 1);', explanation: 'Undoes the inclusion choice cleanly before exploring the exclusion branch.' },
    ],
    commonMistakes: [
      'Forgetting `new ArrayList<>(path)` when saving a valid backtracking path, resulting in empty `[]` lists.',
      'Missing base case termination causing StackOverflowError.',
    ],
    preparationPattern: {
      ruleTitle: 'Recursion & Backtracking Prep Pattern',
      template: 'Draw Recursion Tree (Level 0..n) -> Verify Base Case -> Choose / Recurse / Undo -> Spot repeated nodes for DP Memoization.',
      recallQuiz: [
        { q: 'Why do we copy `new ArrayList<>(path)` at the base case?', a: 'Because ArrayList is a reference on the Heap (`==` concept); backtracking mutates the same list during return!' },
        { q: 'How many subsets exist for an array of size n?', a: '2ⁿ subsets (binary Include/Exclude decision tree of height n).' },
      ],
    },
    practiceProblems: [
      { title: 'Subsets', difficulty: 'Medium', platform: 'LeetCode 78', link: 'https://leetcode.com/problems/subsets/' },
      { title: 'Permutations', difficulty: 'Medium', platform: 'LeetCode 46', link: 'https://leetcode.com/problems/permutations/' },
      { title: 'Combination Sum', difficulty: 'Medium', platform: 'LeetCode 39', link: 'https://leetcode.com/problems/combination-sum/' },
    ],
    summary: 'Draw the cⁿ recursion tree first: depth gives stack space O(n), branching gives time complexity O(2ⁿ / 3ⁿ), and repeated nodes signal DP.',
  },

  'reverse-linked-list': {
    pdfSourceTag: 'PDF Page 3 • Linked Nodes Pointer Manipulation',
    preparationPattern: {
      ruleTitle: 'Linked List Reversal Pattern',
      template: 'Save next = curr.next -> Point curr.next = prev -> Shift prev = curr, curr = next -> Return prev.',
      recallQuiz: [
        { q: 'What happens if you assign `curr.next = prev` BEFORE saving `curr.next`?', a: 'You break the forward pointer and permanently lose the rest of the linked list!' },
      ],
    },
  },

  'stack-queue-array-linkedlist': {
    moduleId: 7,
    moduleTitle: 'Module 7: Stack and Queue',
    topicId: 'stack-queue-array-linkedlist',
    title: 'Stack & Queue Implementations (Array vs Linked List)',
    order: 1,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 2–3 • Stack & Queue Under-the-Hood',
    overview:
      'From Page 2–3 of your notes: both Stack (LIFO) and Queue (FIFO) are counted as Auxiliary Space containers and are fundamentally implemented on top of either Arrays or Linked Lists.',
    importance:
      'Knowing Array vs Linked List trade-offs lets you answer fixed-capacity Circular Queue, Min Stack, Next Greater Element, and BFS Level-Order traversal questions cleanly.',
    conceptEnglish:
      'Stack follows Last-In First-Out (push/pop/peek in O(1)). In Java, prefer `ArrayDeque<Integer>` (array-backed) over legacy `Stack`. Queue follows First-In First-Out (offer/poll/peek in O(1)), implemented using Circular Array or LinkedList nodes (`new LinkedList<>()` / `new ArrayDeque<>()`).',
    conceptHindi:
      'Stack (LIFO) और Queue (FIFO) दोनों को Array या Linked List से बनाया जाता है। Java में Stack और Queue के लिए ArrayDeque सबसे तेज़ और आधुनिक तरीका है।',
    complexity: { time: 'O(1) push/pop/offer/poll', space: 'O(n) Auxiliary Space', bestCase: 'O(1)', worstCase: 'O(1)' },
    visualNotes: [
      {
        heading: 'Array vs Linked List Implementation Comparison (PDF Page 3)',
        kind: 'key-value-table',
        headers: ['Feature', 'Array / Circular Array Implementation', 'Linked List Node Implementation'],
        rows: [
          ['Memory Layout', 'Contiguous memory block (cache friendly)', 'Non-contiguous Heap nodes + `next` pointers'],
          ['Capacity', 'Fixed size (or resizes dynamically like ArrayDeque)', 'Dynamic per node allocation'],
          ['Space Overhead', 'Zero per-element pointer overhead', 'Extra pointer reference per node'],
          ['Core Complexity', 'O(1) LIFO / O(1) Circular FIFO', 'O(1) push/pop & enqueue/dequeue using head+tail'],
        ],
      },
    ],
    dryRun: {
      input: 'Valid Parentheses string s = "({[]})"',
      steps: [
        { step: 1, state: 'Read (, {, [', explanation: 'Push each opening bracket onto Stack -> stack = [(, {, []' },
        { step: 2, state: 'Read ]', explanation: 'Pop [ -> matches! stack = [(, {]' },
        { step: 3, state: 'Read }, )', explanation: 'Pop { then ( -> stack becomes empty -> Valid!' },
      ],
      output: 'true (O(n) time, O(n) Stack auxiliary space)',
    },
    codeImplementations: {
      java: `// Java Modern Stack & Queue via ArrayDeque / LinkedList
import java.util.*;

public class StackQueueDemo {
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>(); // Fast array-backed stack
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(10); q.offer(20);
        System.out.println("Queue peek: " + q.peek() + ", Valid: " + isValid("({[]})"));
    }
}`,
      cpp: `// C++ Stack & Queue
#include <stack>
#include <queue>
// std::stack<int> st; std::queue<int> q;`,
      python: `# Python Stack (list) & Queue (collections.deque)
from collections import deque
q = deque([10, 20])
first = q.popleft()`,
      javascript: `// JS Stack push/pop
function isValid(s) {
  const st = [], map = { '(': ')', '{': '}', '[': ']' };
  for (const c of s) {
    if (map[c]) st.push(map[c]);
    else if (st.pop() !== c) return false;
  }
  return st.length === 0;
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'Deque<Character> stack = new ArrayDeque<>();', explanation: 'Contiguous array-backed implementation faster than synchronized legacy Stack class.' },
      { lineOrBlock: 'else if (stack.isEmpty() || stack.pop() != c)', explanation: 'Checks empty stack first to prevent EmptyStack / NullPointer exceptions!' },
    ],
    commonMistakes: [
      'Implementing Queue using `list.remove(0)` on an ArrayList/Python list — shifting all elements turns O(1) dequeue into O(n)! Always use Circular Array / Deque.',
      'Forgetting `stack.isEmpty()` check before `peek()` or `pop()`.',
    ],
    preparationPattern: {
      ruleTitle: 'Stack & Queue Recognition Pattern',
      template: 'Matching pairs / Next Greater Element / Undo history -> LIFO Stack | Level-order BFS / Shortest unweighted path / Sliding window max -> FIFO Queue / Deque.',
      recallQuiz: [
        { q: 'Which two underlying data structures build both Stack and Queue (PDF Page 3)?', a: 'Array and Linked List.' },
        { q: 'Why is ArrayDeque preferred over ArrayList for a Queue?', a: 'Removing index 0 from ArrayList shifts every element O(n), while ArrayDeque circularly moves the head index in O(1)!' },
      ],
    },
    practiceProblems: [
      { title: 'Valid Parentheses', difficulty: 'Easy', platform: 'LeetCode 20', link: 'https://leetcode.com/problems/valid-parentheses/' },
      { title: 'Implement Queue using Stacks', difficulty: 'Easy', platform: 'LeetCode 232', link: 'https://leetcode.com/problems/implement-queue-using-stacks/' },
      { title: 'Daily Temperatures (Monotonic Stack)', difficulty: 'Medium', platform: 'LeetCode 739', link: 'https://leetcode.com/problems/daily-temperatures/' },
    ],
    summary: 'Stacks & Queues map neatly onto Arrays (ArrayDeque) or Linked Lists—never forget empty-checks and O(n) Auxiliary Space impact.',
  },

  'tree-implementations-and-traversals': {
    moduleId: 9,
    moduleTitle: 'Module 9: Trees and Binary Trees',
    topicId: 'tree-implementations-and-traversals',
    title: 'Tree Hierarchy (Heap, Trie, BST, AVL, Red-Black) & DFS/BFS Traversals',
    order: 1,
    difficulty: 'intermediate',
    pdfSourceTag: 'PDF Page 2–3 • Tree Representations & DFS/BFS',
    overview:
      'Page 3 of your notes classifies Trees into 3 exact implementation families—Array-backed (Heap), String-indexed (Trie), and List/Node-linked (Binary Tree, BST, AVL, Red-Black, B+, Splay)—all traversed via Page 2’s DFS and BFS recursion/queue patterns.',
    importance:
      'Understanding both the Tree Family map and DFS (Recursive Call Stack) vs BFS (Queue Level Order) lets you tackle almost every tree interview question systematically.',
    conceptEnglish:
      'Tree traversals split cleanly into DFS (Preorder Root-Left-Right, Inorder Left-Root-Right which gives SORTED order on BST, Postorder Left-Right-Root) and BFS (Level-by-level traversal using a Queue).',
    conceptHindi:
      'Page 3 के अनुसार Tree तीन तरह से बनता है: Array से (Heap), String से (Trie) और Node List से (Binary Tree, BST, AVL, Red-Black, B+, Splay)। Traversal के लिए DFS (Recursion) और BFS (Queue) उपयोग होते हैं।',
    complexity: { time: 'O(n) DFS/BFS traversal', space: 'O(h) DFS stack (O(log n) balanced, O(n) skewed) • O(w) BFS queue', bestCase: 'O(log n)', worstCase: 'O(n)' },
    visualNotes: [
      {
        heading: '3 Tree Implementation Families (From PDF Page 3 Top Diagram)',
        kind: 'key-value-table',
        headers: ['Implementation Branch', 'Data Structure Built', 'Primary Interview Use Case'],
        rows: [
          ['Tree -> Array', 'Binary Heap (Min / Max Heap)', 'Priority Queue, Kth Largest, Heap Sort'],
          ['Tree -> String', 'Trie (Prefix Tree)', 'Autocomplete, Word Search II, Prefix matching'],
          ['Tree -> List (Linked Nodes)', 'Binary Tree, BST, AVL, Red-Black, B+, Splay', 'Hierarchical search, sorted TreeMap (Red-Black), DB B+ indexing'],
        ],
      },
    ],
    dryRun: {
      input: 'Binary Tree root = [3, 9, 20, null, null, 15, 7]',
      steps: [
        { step: 1, state: 'BFS Queue = [3]', explanation: 'Pop 3 -> enqueue children 9, 20. Level 1 = [3].' },
        { step: 2, state: 'Queue size = 2 ([9, 20])', explanation: 'Pop 9 (no children), pop 20 (enqueue 15, 7). Level 2 = [9, 20].' },
        { step: 3, state: 'Queue size = 2 ([15, 7])', explanation: 'Pop 15 and 7. Level 3 = [15, 7].' },
      ],
      output: 'BFS Level Order = [[3], [9, 20], [15, 7]]',
    },
    codeImplementations: {
      java: `// Java Tree DFS (Height / Recursion) & BFS (Queue Level Order)
import java.util.*;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}

public class TreePatterns {
    // DFS Recursion: Maximum Depth of Binary Tree
    public static int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }

    // BFS Queue: Level Order Traversal
    public static List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                level.add(curr.val);
                if (curr.left != null) q.offer(curr.left);
                if (curr.right != null) q.offer(curr.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
      cpp: `// C++ Max Depth DFS
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + std::max(maxDepth(root->left), maxDepth(root->right));
}`,
      python: `# Python Max Depth DFS
def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
      javascript: `// JS Max Depth DFS
function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'if (root == null) return 0;', explanation: 'Base case stops recursion when reaching child pointers of leaf nodes.' },
      { lineOrBlock: 'int sz = q.size();', explanation: 'Freezing queue size separates nodes strictly level-by-level in BFS.' },
    ],
    commonMistakes: [
      'Calling `q.size()` inside the BFS `for` condition instead of storing `int sz = q.size()` before looping—enqueuing children modifies `q.size()`!',
      'Using BFS when simple DFS recursion solves tree depth / path checks with much less code.',
    ],
    preparationPattern: {
      ruleTitle: 'Tree Question Solving Pattern',
      template: 'Root-to-leaf / subtree info -> Postorder DFS Recursion | Level-by-level / nearest leaf / right view -> BFS Queue (freeze level size) | Sorted property -> BST Inorder DFS.',
      recallQuiz: [
        { q: 'Name all Tree structures shown under the List branch on PDF Page 3.', a: 'Binary Tree, Binary Search Tree (BST), AVL, Red-Black, B+, and Splay.' },
        { q: 'Which Tree uses Array storage vs String indexing?', a: 'Heap uses an Array; Trie uses String character branching!' },
      ],
    },
    practiceProblems: [
      { title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', platform: 'LeetCode 104', link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
      { title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', platform: 'LeetCode 102', link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
      { title: 'Lowest Common Ancestor of a Binary Tree', difficulty: 'Medium', platform: 'LeetCode 236', link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
    ],
    summary: 'Know how Heap (Array), Trie (String), and Linked Trees (BT/BST/AVL/Red-Black) store data, then pair DFS (recursion) with BFS (queue).',
  },

  'graph-matrix-list-bfs-dfs': {
    moduleId: 11,
    moduleTitle: 'Module 11: Graphs and Traversal',
    topicId: 'graph-matrix-list-bfs-dfs',
    title: 'Graph Representations (Adjacency Matrix vs List) & BFS/DFS Pattern',
    order: 1,
    difficulty: 'intermediate',
    pdfSourceTag: 'PDF Page 2–3 • Graph Architecture & Traversal',
    overview:
      'Page 3 highlights the two canonical Graph storage forms—Adjacency Matrix and Adjacency List—which combine with Page 2’s DFS (Recursion) and BFS (Queue) traversals plus a visited tracker to prevent cycles.',
    importance:
      'Nearly all Graph problems (Number of Islands, Course Schedule, Shortest Path) start by converting input edges into an Adjacency List or exploring a 2D grid Matrix cleanly without revisiting nodes.',
    conceptEnglish:
      'Use Adjacency Matrix `int[V][V]` when the graph is dense or given as a 2D grid (O(1) edge lookup, O(V²) space). Use Adjacency List `List<List<Integer>>` for sparse real-world graphs (O(V + E) space and traversal). Always mark nodes `visited` upon enqueueing/entering!',
    conceptHindi:
      'Graph को मुख्य रूप से दो तरीकों से स्टोर किया जाता है: Adjacency Matrix (2D Array — O(V²) जगह) और Adjacency List (ArrayList of Lists — O(V+E) जगह)। साइकिल से बचने के लिए हमेशा `visited` array/set रखें।',
    complexity: { time: 'O(V + E) Adjacency List • O(V²) Matrix', space: 'O(V + E) List • O(V²) Matrix', bestCase: 'O(V)', worstCase: 'O(V + E)' },
    visualNotes: [
      {
        heading: 'Adjacency Matrix vs Adjacency List (PDF Page 3 Top Diagram)',
        kind: 'key-value-table',
        headers: ['Criteria', 'Adjacency Matrix (2D Array)', 'Adjacency List (Array of ArrayLists)'],
        rows: [
          ['Space Complexity', 'O(V²)', 'O(V + E) — optimal for sparse graphs'],
          ['Check if Edge (u,v) exists', 'O(1) instant matrix[u][v]', 'O(degree(u))'],
          ['Iterate All Neighbors of u', 'O(V) checks non-edges too', 'O(degree(u)) — only real neighbors'],
          ['Typical LeetCode Input', 'Grids / Islands / dense routes', 'Prerequisites / Social networks / Edges list'],
        ],
      },
    ],
    dryRun: {
      input: 'V = 4, Edges = [[0,1], [0,2], [1,3]] starting BFS from 0',
      steps: [
        { step: 1, state: 'Build List: 0->[1,2], 1->[0,3], 2->[0], 3->[1]', explanation: 'Populates adjacency list in O(V + E).' },
        { step: 2, state: 'Queue=[0], visited={0}', explanation: 'Pop 0 -> mark & enqueue unvisited neighbors 1 and 2.' },
        { step: 3, state: 'Pop 1 -> enqueue 3', explanation: 'Visited prevents looping back to 0! BFS order: [0, 1, 2, 3].' },
      ],
      output: 'Shortest unweighted distances from node 0 computed in O(V + E).',
    },
    codeImplementations: {
      java: `// Java Graph Adjacency List Construction + BFS Traversal
import java.util.*;

public class GraphDemo {
    public static List<Integer> bfsGraph(int v, int[][] edges, int start) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < v; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        boolean[] visited = new boolean[v];
        Queue<Integer> q = new ArrayDeque<>();
        List<Integer> order = new ArrayList<>();

        visited[start] = true;
        q.offer(start);

        while (!q.isEmpty()) {
            int curr = q.poll();
            order.add(curr);
            for (int nxt : adj.get(curr)) {
                if (!visited[nxt]) {
                    visited[nxt] = true; // Mark visited BEFORE enqueueing!
                    q.offer(nxt);
                }
            }
        }
        return order;
    }
}`,
      cpp: `// C++ Adjacency List BFS
#include <vector>
#include <queue>`,
      python: `# Python Adjacency List BFS
from collections import deque`,
      javascript: `// JS Adjacency List BFS`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'visited[nxt] = true; q.offer(nxt);', explanation: 'Marking visited BEFORE pushing prevents duplicate nodes flooding the queue!' },
      { lineOrBlock: 'List<List<Integer>> adj = new ArrayList<>();', explanation: 'Builds O(V + E) Adjacency List cleanly using dynamic ArrayLists.' },
    ],
    commonMistakes: [
      'Marking a node `visited` AFTER popping it from the Queue—causes the same node to be pushed multiple times (TLE / MLE)! Mark visited when pushing.',
      'Forgetting disconnected components (`for (int i = 0; i < V; i++) if (!visited[i]) ...`).',
    ],
    preparationPattern: {
      ruleTitle: 'Graph Solving Pattern',
      template: 'Build Adjacency List (unless 2D Grid) -> Create visited[] -> Pick BFS (Shortest Unweighted Path) or DFS (Connectivity / Cycle) -> Mark visited ON ENTRY.',
      recallQuiz: [
        { q: 'When is Adjacency List preferred over Adjacency Matrix (PDF Page 3)?', a: 'When graphs are sparse (E << V²), since List uses O(V+E) space instead of O(V²).' },
        { q: 'When must you mark a node `visited` during Graph BFS?', a: 'Immediately before `q.offer(neighbor)` so no duplicate copies enter the queue!' },
      ],
    },
    practiceProblems: [
      { title: 'Number of Islands', difficulty: 'Medium', platform: 'LeetCode 200', link: 'https://leetcode.com/problems/number-of-islands/' },
      { title: 'Course Schedule', difficulty: 'Medium', platform: 'LeetCode 207', link: 'https://leetcode.com/problems/course-schedule/' },
      { title: 'Clone Graph', difficulty: 'Medium', platform: 'LeetCode 133', link: 'https://leetcode.com/problems/clone-graph/' },
    ],
    summary: 'Adjacency Matrix suits dense graphs/grids; Adjacency List saves memory O(V+E) on edge lists. Combine with visited[] + BFS/DFS.',
  },

  '0-1-knapsack-problem': {
    pdfSourceTag: 'PDF Page 2 • Recursion -> Dynamic Programming',
    preparationPattern: {
      ruleTitle: 'Recursion Tree -> DP Conversion Pattern',
      template: '1) Write Include/Exclude Recursion Tree -> 2) Identify changing params (i, w) -> 3) Cache repeated states (2D table / 1D reverse DP) -> Verify O(N*W) Time.',
      recallQuiz: [
        { q: 'Why does naive 0/1 Knapsack recursion grow to O(2ⁿ) (PDF Page 2 tree)?', a: 'Every item branches into 2 choices (Include vs Exclude), generating 2⁰ + 2¹ + ... + 2ⁿ calls!' },
        { q: 'Why does the 1D Knapsack loop iterate backward (`w = capacity; w >= wt[i]; w--`)?', a: 'To ensure each item is only counted ONCE (0/1) using values from the previous item row!' },
      ],
    },
  },
};

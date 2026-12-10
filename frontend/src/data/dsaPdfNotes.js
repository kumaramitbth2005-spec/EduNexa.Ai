// Structured Handwritten-PDF Study Notes & 5-Step Guided Preparation Patterns for DSA Studio
// Complete Line-by-Line Formatted Notes (Pages 1-4: Time Complexity, Space Complexity, DSA Mind-Map, Arrays & ArrayList)

export const DSA_PREPARATION_STEPS = [
  { id: 1, short: 'Notes & Diagrams', title: 'Step 1: Handwritten Notes & Visual Breakdown' },
  { id: 2, short: 'Rules & Traps', title: 'Step 2: Complexity, Memory & Common Traps' },
  { id: 3, short: 'Code & Dry Run', title: 'Step 3: Multi-Language Code, Methods & Dry Run' },
  { id: 4, short: 'Pattern Recall', title: 'Step 4: Recognition Template & Quick Concept Check' },
  { id: 5, short: 'Practice & Master', title: 'Step 5: Guided LeetCode Queue & Mastery' },
];

export const DSA_FALLBACK_MODULES = [
  { id: 1, title: 'Programming Foundations', description: 'DSA Master Mind-Map: Array/For-Loop vs Recursion roadmap & data structure hierarchy' },
  { id: 2, title: 'Time and Space Complexity', description: 'Complete Handwritten PDF Notes: Time & Space Complexity, Loop Tracing (i-vi), Recursion Trees & Core Array Foundations' },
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
  'big-o-notation-analysis': {
    moduleId: 2,
    moduleTitle: 'Module 2: Time and Space Complexity',
    topicId: 'big-o-notation-analysis',
    title: 'Time & Space Complexity + Core Arrays Notes (Complete PDF Guide)',
    order: 1,
    difficulty: 'beginner',
    pdfSourceTag: 'Complete Handwritten PDF (Pages 1–4)',
    overview:
      'Time Complexity measures how execution steps grow as input size (n) increases.\n' +
      'Space Complexity measures total memory consumed, with interviews focusing on Auxiliary (Extra) Space.\n\n' +
      'Click any section pill below to jump directly to Time Complexity, Loop Tracing (i–vi), Space Complexity, DSA Mind-Map, Arrays Memory, or ArrayList Methods.',
    importance:
      'Every coding interview expects you to analyze Time Complexity using Worst-Case Big-O O( ), evaluate Auxiliary Space accurately,\n' +
      'and choose efficient Data Structures (Arrays, ArrayList, Stack, Queue, HashMap, Tree, Graph) cleanly.',
    conceptEnglish:
      '1. Always evaluate Worst-Case Big-O O( ) for interview guarantees.\n' +
      '2. Track loop initial values + update rules carefully (avoid the i = 0 with *= infinite loop trap!).\n' +
      '3. Count Extra (Auxiliary) Space separately: Variables take O(1), while Array, String, Stack, Queue, HashMap, and HashSet take O(n).\n' +
      '4. Understand how underlying memory works: contiguous int (4 bytes) vs char (2 bytes), Stack vs Heap references, == vs equals(), Arrays.* helpers, and ArrayList.',
    conceptHindi:
      '1. इंटरव्यू में हमेशा Worst Case यानी Big-O notation O( ) देखा जाता है।\n' +
      '2. लूप में i++ हो तो O(n), i *= 2 (जब i >= 1 हो) तो O(log n) होता है।\n' +
      '3. सावधानी: यदि i = 0 से शुरू करके i *= 5 करेंगे तो 0 * 5 = 0 होने से Infinite Loop बन जाएगा।\n' +
      '4. Auxiliary Space का मतलब Extra Space है (Variable, Array, String, Stack, Queue, HashMap, HashSet)।\n' +
      '5. Non-primitive में == हमेशा reference (मेमोरी पता) चेक करता है, जबकि equals() मान (value) चेक करता है।',
    syntaxAndOperations:
      'Growth Order (Fastest -> Slowest):\n' +
      'O(1) -> O(log n) -> O(n) -> O(n log n) -> O(n²) -> O(cⁿ) -> O(n!)\n\n' +
      'Asymptotic Cases:\n' +
      'Worst Case   -> Big-O   -> O( )\n' +
      'Average Case -> Theta   -> Θ( )\n' +
      'Best Case    -> Omega   -> Ω( )',
    visualNotes: [
      {
        id: 'sec-time-complexity',
        heading: 'Section 1: Time Complexity Classes, Notations & Log Intuition (Page 1)',
        kind: 'split-cards',
        cards: [
          {
            title: 'Growth Order (Top to Bottom)',
            color: 'primary',
            items: [
              'O(1) → Constant (fixed single step)',
              'O(log n) → Logarithmic (halves/divides search space)',
              'O(n) → Linear (single pass over n items)',
              'O(n log n) → Linearithmic (Merge Sort / Quick Sort)',
              'O(n²), O(n³)... → Quadratic / Cubic (nested loops)',
              'O(cⁿ) e.g. 2ⁿ, 3ⁿ → Exponential (branching recursion)',
              'O(n!) → Factorial (all permutations)',
            ],
          },
          {
            title: '3 Cases & Log Math Examples',
            color: 'indigo',
            items: [
              'i) Worst Case → Big-O Notation → O( )  [Most Important]',
              'ii) Average Case → Theta Notation → Θ( )',
              'iii) Best Case → Omega Notation → Ω( )',
              '---',
              'Log Examples from Notes:',
              'log₂ 16 = 4   (since 2⁴ = 16)',
              'log₂ 2¹⁰ = 10   (only ~10 steps for n = 1024)',
              'log₂ 2¹⁰⁰⁰ = 1000',
            ],
          },
        ],
      },
      {
        id: 'sec-loop-tracing',
        heading: 'Section 2: Solved Loop Complexity Examples (i – vi from Pages 1–2)',
        kind: 'loop-traces',
        examples: [
          {
            label: 'Example (i) — Single Linear Loop',
            code: 'for (int i = 1; i <= n; i++) {\n    System.out.println(i);\n}',
            result: 'Time Complexity: O(n)',
            badgeColor: 'emerald',
            notes: [
              'Counter i starts at 1 and increments by +1 each step until n.',
              'Total iterations = n steps.',
            ],
          },
          {
            label: 'Example (ii) — Nested Linear Loops',
            code: 'for (int i = 1; i <= n; i++) {          // runs O(n)\n    for (int j = 1; j <= n; j++) {      // runs O(n)\n        System.out.println(i + j);\n    }\n}',
            result: 'Time Complexity: O(n²)',
            badgeColor: 'amber',
            notes: [
              'Outer loop runs n times.',
              'For each outer iteration, inner loop runs n times → n × n = O(n²).',
            ],
          },
          {
            label: 'Example (iii) — Multiplicative Step (i *= 2)',
            code: 'for (int i = 1; i <= n; i *= 2) {\n    System.out.println(i);\n}',
            result: 'Time Complexity: O(log n)',
            badgeColor: 'emerald',
            notes: [
              'Values of i jump as 1, 2, 4, 8, 16, ..., 2ᵏ <= n.',
              'Stops when 2ᵏ > n → k ≈ log₂(n) steps.',
            ],
          },
          {
            label: 'Example (iv) — INFINITE LOOP TRAP (i = 0; i *= 5)',
            code: 'for (int i = 0; i <= n; i *= 5) {\n    System.out.println(i);\n}',
            result: 'INFINITE LOOP ⚠️ (NOT O(log n))',
            badgeColor: 'rose',
            notes: [
              'Trap from Page 1 (marked with X over O(log n))!',
              'Starting with i = 0 means i *= 5 calculates 0 × 5 = 0 forever.',
              'Fix: Initialize int i = 1 → then complexity becomes O(log₅ n) = O(log n).',
            ],
          },
          {
            label: 'Example (v) — Linear Outer + Logarithmic Inner Loop',
            code: 'for (int i = 1; i <= n; i++) {          // O(n)\n    for (int j = 1; j <= n; j *= 2) {   // O(log n)\n        System.out.println(i + " " + j);\n    }\n}',
            result: 'Time Complexity: O(n log n)',
            badgeColor: 'primary',
            notes: [
              'Outer loop executes n times.',
              'Inner loop doubles j from 1 up to n taking log₂(n) steps → O(n log n).',
            ],
          },
          {
            label: 'Example (vi) — Full Nested Quadratic Print',
            code: 'for (int i = 1; i <= n; i++) {          // O(n)\n    for (int j = 1; j <= n; j++) {      // O(n)\n        System.out.println(i + ", " + j);\n    }\n}',
            result: 'Time Complexity: O(n²)',
            badgeColor: 'amber',
            notes: [
              'Outer O(n) × Inner O(n) yields O(n²) total operations.',
            ],
          },
        ],
      },
      {
        id: 'sec-space-recursion',
        heading: 'Section 3: Space Complexity, Auxiliary Space & Recursion Trees (Page 2)',
        kind: 'split-cards',
        cards: [
          {
            title: 'Space Complexity & 7 Extra Space Sources',
            color: 'primary',
            items: [
              'Auxiliary Space = Extra Space created beyond input',
              'In-Place: O(1) extra space (variables only)',
              'Out-Place: O(n) extra space (new containers)',
              '---',
              '7 Extra Space Containers:',
              'i) Variable  [O(1)]',
              'ii) Array  [O(n)]',
              'iii) String  [O(n)]',
              'iv) Stack  [Explicit OR Recursion Call Stack]',
              'v) Queue  [O(n)]',
              'vi) HashMap  [O(n)]',
              'vii) HashSet  [O(n)]',
            ],
          },
          {
            title: 'Recursion Tree Branching (Cⁿ → 2ⁿ / 3ⁿ)',
            color: 'indigo',
            items: [
              'Level 0 (Root f(5)): 2⁰ = 1 node',
              'Level 1 (f(4), f(3)): 2¹ = 2 nodes',
              'Level 2: 2² = 4 nodes',
              'Level 3: 2³ = 8 nodes',
              'Level 4: 2⁴ = 16 nodes',
              '---',
              '2-branch recursion total time → O(2ⁿ)',
              '3-branch recursion total time → O(3ⁿ)',
              'Max active Stack Depth at a time → O(n)',
            ],
          },
        ],
      },
      {
        id: 'sec-dsa-flow',
        heading: 'Section 4: DSA Preparation Roadmap Flow & Hierarchy (Pages 2–3)',
        kind: 'split-cards',
        cards: [
          {
            title: 'Path A: Array → For Loop Branch',
            color: 'primary',
            items: [
              '1. 2D Array',
              '2. String',
              '3. HashMap / HashSet',
              '4. ArrayList',
              '5. Binary Search',
              '6. Sorting',
              '7. Stack (Array / LinkedList)',
              '8. Queue (Array / LinkedList)',
              '9. Heap (Array-backed Tree)',
              '10. Heap Sort',
            ],
          },
          {
            title: 'Path B: Recursion & Tree/Graph Branch',
            color: 'indigo',
            items: [
              'Tree → DFS & BFS',
              'Tree → Array: Heap | String: Trie',
              'Tree → List: Binary Tree, BST, AVL, Red-Black, B+, Splay',
              '---',
              'Graph → DFS & BFS',
              'Graph → Adjacency Matrix & Adjacency List',
              '---',
              'Backtracking',
              'D.P. (Dynamic Programming)',
              'Divide & Conquer',
              'Greedy Algorithms',
            ],
          },
        ],
      },
      {
        id: 'sec-array-memory',
        heading: 'Section 5: Array Memory Layout, Declarations & Stack vs Heap (Page 3)',
        kind: 'line-list',
        items: [
          {
            badge: '4 Array Rules',
            title: 'Core Properties of Array',
            lines: [
              'i) It has a contiguous memory location.',
              'ii) It can store similar type of data type (homogeneous elements).',
              'iii) Array has fixed size.',
              'iv) It is static in nature.',
            ],
          },
          {
            badge: 'Memory Stride',
            title: 'Exact Byte Addressing (int = 4 bytes vs char = 2 bytes)',
            lines: [
              'i) int[] arr = {10, 20, 30, 40, 50, 60}  (int takes 4 bytes)',
              '   Index 0 → Addr 100..103 (10) | Index 1 → 104 (20) | Index 2 → 108 (30)',
              '   Index 3 → Addr 112 (40) | Index 4 → 116 (50) | Index 5 → 120 (60)',
              'ii) char[] arr1 = {\'a\', \'b\', \'d\', \'e\', \'g\'}  (char takes 2 bytes)',
              '   Index 0 → 100 | Index 1 → 102 | Index 2 → 104 | Index 3 → 106 | Index 4 → 108',
            ],
          },
          {
            badge: 'Declaration',
            title: 'Array Literal vs new Keyword (Stack & Heap)',
            lines: [
              'i) Array Literal:',
              '   data_type[] array_name = {10, 20, 30};   // e.g. int[] arr1 = {10, 20, 30};',
              'ii) Using new Keyword:',
              '   data_type[] array_name = new data_type[size];   // e.g. int[] arr2 = new int[5];',
              'Memory Allocation: Reference (arr1, arr2) lives on Stack; data block lives on Heap.',
            ],
          },
        ],
      },
      {
        id: 'sec-arrays-methods',
        heading: 'Section 6: java.util.Arrays Methods, == vs equals() & ArrayList (Pages 3–4)',
        kind: 'line-list',
        items: [
          {
            badge: '== vs equals()',
            title: 'Critical Interview Comparison Rule',
            lines: [
              'i) equals() / Arrays.equals() → checks ONLY content / value.',
              'ii) == (Non-primitive objects / arrays) → checks MEMORY REFERENCE (address).',
              'iii) == (Primitive types: int, char) → checks actual VALUE.',
            ],
          },
          {
            badge: '10 Arrays Methods',
            title: 'java.util.Arrays Essential API',
            lines: [
              'i) Arrays.toString(array);',
              'ii) Arrays.deepToString(array);',
              'iii) Arrays.copyOf(array, length);',
              'iv) Arrays.copyOfRange(array, from, to);',
              'v) Arrays.equals(array1, array2);',
              'vi) Arrays.deepEquals(array1, array2);',
              'vii) Arrays.sort(array);',
              'viii) Arrays.binarySearch(array, key);',
              'ix) Arrays.fill(array, value);',
              'x) Arrays.parallelSort(array);',
            ],
          },
          {
            badge: 'ArrayList (Dynamic)',
            title: 'ArrayList<Type> list = new ArrayList<>(); (12 Methods)',
            lines: [
              'i) add(element)                  → appends to end',
              'ii) add(index, element)          → inserts at index & shifts right',
              'iii) get(index)                  → O(1) read at index',
              'iv) set(index, element)          → O(1) update at index',
              'v) remove(index)                 → deletes element & shifts left',
              'vi) size()                       → current count of elements',
              'vii) clear()                     → empties the list',
              'viii) contains(element)          → true/false search',
              'ix) isEmpty()                    → true if size == 0',
              'x) indexOf(element)              → returns FIRST occurrence, otherwise -1',
              'xi) lastIndexOf(element)         → returns LAST occurrence, otherwise -1',
              'xii) toArray()                   → converts ArrayList into a standard array',
            ],
          },
        ],
      },
    ],
    preparationPattern: {
      ruleTitle: 'Time, Space & Foundation Mastery Pattern',
      template:
        '1) Spot dominant loop/branch -> Verify i >= 1 for *= updates\n' +
        '2) Evaluate Worst-Case Big-O O( ) first, then Ω( ) / Θ( )\n' +
        '3) Count Auxiliary Space across all 7 extra structures (Variables O(1) vs Collections/Stack O(n))\n' +
        '4) Pick optimal Java structure (Array / ArrayList / ArrayDeque) & compare with Arrays.equals()',
      recallQuiz: [
        { q: 'Why did Example (iv) `for (int i = 0; i <= n; i *= 5)` fail to run in O(log n)?', a: 'Starting at i = 0 keeps i * 5 = 0 forever, creating an INFINITE LOOP!\nFix: start from int i = 1 so it runs in O(log₅ n) = O(log n).' },
        { q: 'Which notation measures Worst Case, Average Case, and Best Case?', a: 'Worst Case = Big-O O( )\nAverage Case = Theta Θ( )\nBest Case = Omega Ω( ).' },
        { q: 'List all 7 extra-space sources in Auxiliary Space (Page 2).', a: '1. Variable\n2. Array\n3. String\n4. Stack\n5. Queue\n6. HashMap\n7. HashSet.' },
        { q: 'If int[] arr starts at address 100 and char[] arr1 starts at 100, what addresses are index 3 at?', a: 'int[] index 3 = 100 + 3 × 4 = 112 (4 bytes each)\nchar[] index 3 = 100 + 3 × 2 = 106 (2 bytes each).' },
        { q: 'What is the difference between `==` and `.equals()` / `Arrays.equals()`?', a: 'For primitives, `==` checks value.\nFor non-primitives/arrays, `==` checks Heap memory reference while `equals()` / `Arrays.equals()` checks actual values.' },
        { q: 'What does `list.indexOf(x)` return when x is missing, and what converts ArrayList to an array?', a: '`indexOf(x)` returns `-1` when not found.\n`list.toArray()` converts the ArrayList back into an array.' },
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
    pdfSourceTag: 'PDF Page 2 • Deep Dive',
    overview:
      'Space Complexity counts total memory used (Input + Auxiliary).\n' +
      'Auxiliary Space measures ONLY the Extra Space allocated temporarily during execution.\n\n' +
      'In-place solutions solve problems in O(1) extra space; Out-place solutions allocate O(n) extra structures.',
    importance:
      'Recognizing all 7 sources of Auxiliary Space—and separating recursion call-stack depth O(n) from exponential branching time O(2ⁿ)—prevents Memory Limit Exceeded (MLE) failures.',
    conceptEnglish:
      '7 Sources of Extra Space:\ni) Variable (O(1))\nii) Array (O(n))\niii) String (O(n))\niv) Stack / Recursion Stack (O(n))\nv) Queue (O(n))\nvi) HashMap (O(n))\nvii) HashSet (O(n))',
    conceptHindi:
      'Auxiliary Space का अर्थ इनपुट के अलावा उपयोग की गई अतिरिक्त मेमोरी है।\n' +
      'Variable O(1) लेता है, जबकि नया Array, String, Stack, Queue, HashMap और HashSet O(n) लेते हैं।',
    complexity: { time: 'O(2ⁿ) / O(3ⁿ) tree -> O(n) with DP', space: 'O(n) Stack/Collections -> O(1) In-Place', bestCase: 'O(1)', worstCase: 'O(n)' },
    visualNotes: [
      {
        heading: '7 Sources of Extra Space & Exponential Tree Levels (Page 2)',
        kind: 'line-list',
        items: [
          {
            badge: 'Aux Space List',
            title: 'Every Allocation That Adds Extra Space',
            lines: [
              'i) Variable → scalar counters & pointers (O(1))',
              'ii) Array → contiguous heap block (O(n))',
              'iii) String / StringBuilder → character buffer (O(n))',
              'iv) Stack → explicit Stack OR Recursion Call Stack (O(n) max depth)',
              'v) Queue → BFS queue (O(n))',
              'vi) HashMap → key-value frequency storage (O(n))',
              'vii) HashSet → unique elements tracking (O(n))',
            ],
          },
          {
            badge: 'Recursion Tree',
            title: 'Binary (2ⁿ) & Ternary (3ⁿ) Node Growth by Level',
            lines: [
              'Level 0 (Root call): 2⁰ = 1 node',
              'Level 1: 2¹ = 2 nodes',
              'Level 2: 2² = 4 nodes',
              'Level 3: 2³ = 8 nodes',
              'Time Complexity = O(2ⁿ)  |  Max Stack Space Depth = O(n)',
            ],
          },
        ],
      },
    ],
    preparationPattern: {
      ruleTitle: 'Space Complexity & Aux Space Audit Pattern',
      template:
        '1) Check In-Place O(1) Variables vs Out-Place Collections\n' +
        '2) Measure Recursion Stack Depth (tree height, NOT total nodes!)\n' +
        '3) Flatten O(2ⁿ) tree via DP Array O(n) or 2 Variables O(1).',
      recallQuiz: [
        { q: 'List all 7 extra space sources shown in the Space Complexity box on Page 2.', a: '1. Variable\n2. Array\n3. String\n4. Stack\n5. Queue\n6. HashMap\n7. HashSet.' },
        { q: 'What is the maximum call stack space of an O(2ⁿ) recursion tree of height n?', a: 'O(n) because DFS executes one path down to the leaf at a time.' },
      ],
    },
  },

  'dsa-mindmap-foundations': {
    moduleId: 1,
    moduleTitle: 'Module 1: Programming Foundations',
    topicId: 'dsa-mindmap-foundations',
    title: 'DSA Master Mind-Map: Array vs Recursion Paths & Core Hierarchy',
    order: 1,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 2–3 • Core DSA Roadmap',
    overview:
      'Every Data Structure and Algorithm grows out of two pillars:\n' +
      '1) Array + For-Loop path\n' +
      '2) Recursion + Choice Tree path',
    importance:
      'Knowing which structure implements Heap (Array), Trie (String), BST/AVL/Red-Black (List), and Graph (Matrix / List) makes pattern selection effortless.',
    conceptEnglish:
      'Array + For-Loop Path:\n2D Array -> String -> HashMap/HashSet -> ArrayList -> Binary Search -> Sorting -> Stack -> Queue -> Heap -> Heap Sort.\n\nRecursion Path:\nTree (DFS/BFS) -> Graph (DFS/BFS) -> Backtracking -> D.P. -> Divide & Conquer -> Greedy.',
    conceptHindi:
      'पूरा DSA दो रास्तों पर चलता है:\n1) Array और For Loop रास्ता\n2) Recursion रास्ता (Tree, Graph DFS/BFS, Backtracking, DP, Greedy)।',
    complexity: { time: 'Framework Guide', space: 'Core Foundations', bestCase: 'O(1)', worstCase: 'O(2ⁿ)' },
    visualNotes: [
      {
        heading: 'Two Pillars & Data Structure Implementations (Pages 2–3)',
        kind: 'line-list',
        items: [
          {
            badge: 'Pillar 1: Array',
            title: 'For-Loop Topic Sequence',
            lines: [
              '1. 2D Array  → Grids & Matrices',
              '2. String  → Character sequences',
              '3. HashMap / HashSet  → O(1) frequency lookup',
              '4. ArrayList  → Dynamic resizing array',
              '5. Binary Search  → O(log n) sorted search',
              '6. Sorting  → Merge / Quick / Arrays.sort',
              '7. Stack & Queue  → Backed by Array or LinkedList',
              '8. Heap & Heap Sort  → Array-backed Priority Tree',
            ],
          },
          {
            badge: 'Pillar 2: Recursion',
            title: 'Tree, Graph & Choice Branch',
            lines: [
              '1. Tree (DFS & BFS) → Array: Heap | String: Trie | List: BT, BST, AVL, Red-Black, B+, Splay',
              '2. Graph (DFS & BFS) → Adjacency Matrix & Adjacency List',
              '3. Backtracking → Pick, Recurse, Undo',
              '4. D.P. → Cached Recursion Tree',
              '5. Divide & Conquer & Greedy',
            ],
          },
        ],
      },
    ],
    preparationPattern: {
      ruleTitle: '5-Phase Mastery Sequence',
      template: 'Phase 1: Time & Space Complexity -> Phase 2: Array & ArrayList -> Phase 3: HashMap/Stack/Queue -> Phase 4: Recursion -> Phase 5: Trees, Graphs & DP',
      recallQuiz: [
        { q: 'Which underlying data structures build Tree variants on Page 3?', a: 'Array → Heap\nString → Trie\nList → Binary Tree, BST, AVL, Red-Black, B+, Splay.' },
        { q: 'Which two storage types build Graph on Page 3?', a: 'Adjacency Matrix and Adjacency List.' },
      ],
    },
  },

  'arrays-memory-and-utilities': {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'arrays-memory-and-utilities',
    title: 'Arrays Memory Model, Declarations, == vs equals & Arrays Methods',
    order: 1,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 3–4 • Array Deep Dive',
    overview:
      'An Array stores homogeneous elements in contiguous memory.\n' +
      'int takes 4 bytes (addresses 100, 104, 108...); char in Java takes 2 bytes (100, 102, 104...).\n' +
      'Stack stores references while Heap stores elements.',
    importance:
      'Prevents Java == vs Arrays.equals() traps and masters all 10 Arrays.* utility methods.',
    conceptEnglish:
      'i) Contiguous memory location\nii) Stores similar data type only\niii) Fixed size\niv) Static in nature.\n\n' +
      'Literal: int[] arr1 = {10, 20, 30};\n' +
      'New Keyword: int[] arr2 = new int[5];',
    conceptHindi:
      'Array लगातार मेमोरी में समान डेटा टाइप रखता है।\n' +
      'Non-primitive में == reference चेक करता है और Arrays.equals() value चेक करता है।',
    complexity: { time: 'O(1) access • O(n log n) sort', space: 'O(n) heap block', bestCase: 'O(1)', worstCase: 'O(n log n)' },
    visualNotes: [
      {
        heading: 'Memory Addresses, == vs equals & Arrays Methods (Pages 3–4)',
        kind: 'line-list',
        items: [
          {
            badge: 'Memory Model',
            title: '4-Byte int vs 2-Byte char Contiguous Layout',
            lines: [
              'int[] arr = {10, 20, 30, 40, 50, 60} → Addresses: 100, 104, 108, 112, 116, 120',
              'char[] arr1 = {\'a\', \'b\', \'d\', \'e\', \'g\'} → Addresses: 100, 102, 104, 106, 108',
              'Stack holds variable references; Heap allocates the contiguous array blocks.',
            ],
          },
          {
            badge: '10 Methods',
            title: 'java.util.Arrays Helper List',
            lines: [
              'i) Arrays.toString(array)',
              'ii) Arrays.deepToString(array)',
              'iii) Arrays.copyOf(array, length)',
              'iv) Arrays.copyOfRange(array, from, to)',
              'v) Arrays.equals(array1, array2)',
              'vi) Arrays.deepEquals(array1, array2)',
              'vii) Arrays.sort(array)',
              'viii) Arrays.binarySearch(array, key)',
              'ix) Arrays.fill(array, value)',
              'x) Arrays.parallelSort(array)',
            ],
          },
        ],
      },
    ],
    preparationPattern: {
      ruleTitle: 'Array Comparison & Binary Search Rule',
      template: 'Use == ONLY on primitives -> Use Arrays.equals() for 1D arrays -> Use Arrays.deepEquals() for 2D arrays -> Always sort before Arrays.binarySearch().',
      recallQuiz: [
        { q: 'Why does `arr1 == arr2` return false for two identical arrays?', a: 'Because `==` on non-primitives checks Stack Heap-references, not content values.' },
        { q: 'How many bytes apart are consecutive elements in `int[]` vs `char[]` in Java?', a: 'int = 4 bytes; char = 2 bytes.' },
      ],
    },
  },

  'arraylist-dynamic-array': {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'arraylist-dynamic-array',
    title: 'ArrayList (Dynamic Array) — Internals & 12 Essential Methods',
    order: 2,
    difficulty: 'beginner',
    pdfSourceTag: 'PDF Page 4 • Dynamic Array',
    overview:
      'ArrayList<Type> list = new ArrayList<>();\n' +
      'Dynamic resizing array supporting automatic growth while keeping O(1) indexed access.',
    importance:
      'Core collection for variable-length outputs, subsets, and graph adjacency lists.',
    conceptEnglish:
      'All 12 Methods from Notes:\n' +
      'i) add(element)\n' +
      'ii) add(index, element)\n' +
      'iii) get(index)\n' +
      'iv) set(index, element)\n' +
      'v) remove(index)\n' +
      'vi) size()\n' +
      'vii) clear()\n' +
      'viii) contains(element)\n' +
      'ix) isEmpty()\n' +
      'x) indexOf(element) -> first occurrence or -1\n' +
      'xi) lastIndexOf(element) -> last occurrence or -1\n' +
      'xii) toArray() -> converts list into array',
    conceptHindi:
      'ArrayList एक डायनामिक ऐरे है।\n' +
      'indexOf(element) न मिलने पर -1 लौटाता है और toArray() इसे सामान्य array में बदलता है।',
    complexity: { time: 'get/set/add(end): O(1) • add(idx)/remove/contains: O(n)', space: 'O(n)', bestCase: 'O(1)', worstCase: 'O(n)' },
    preparationPattern: {
      ruleTitle: 'ArrayList Efficiency Rule',
      template: 'Append at end O(1) -> Avoid remove(0) shifts inside loops -> Distinguish remove(int index) vs remove(Integer value).',
      recallQuiz: [
        { q: 'What does `indexOf(elem)` return when the element is absent?', a: '-1.' },
        { q: 'Which method converts an ArrayList back to a standard array?', a: '`toArray()` (e.g. `list.toArray(new Integer[0])`).' },
      ],
    },
  },

  'two-pointers-technique': {
    pdfSourceTag: 'Core Array Pattern',
    preparationPattern: {
      ruleTitle: 'Two Pointers Pattern Template',
      template: 'Sort (if needed) -> Initialize left=0, right=n-1 -> Move inward until left >= right -> O(n) Time, O(1) Aux Space.',
      recallQuiz: [
        { q: 'Why does Two Pointers achieve O(1) auxiliary space?', a: 'It uses only two scalar int variables (`left`, `right`) instead of a HashMap or extra Array.' },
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
    pdfSourceTag: 'PDF Page 2 • Recursion Branch',
    preparationPattern: {
      ruleTitle: 'Recursion & Backtracking Prep Pattern',
      template: '1) Base Case\n2) Loop Choices & Pick\n3) Recurse deeper\n4) Unpick (Backtrack)',
      recallQuiz: [
        { q: 'Why clone `new ArrayList<>(path)` at the base case?', a: 'Because `path` is a mutable reference on Heap; backtracking clears it on return!' },
      ],
    },
  },

  'reverse-linked-list': {
    pdfSourceTag: 'PDF Page 3 • Linked Nodes Pointer Manipulation',
    preparationPattern: {
      ruleTitle: 'Linked List Reversal Pattern',
      template: '1) Save next = curr.next\n2) curr.next = prev\n3) prev = curr, curr = next\n4) Return prev.',
      recallQuiz: [
        { q: 'Why save `curr.next` BEFORE assigning `curr.next = prev`?', a: 'Otherwise the reference to all remaining nodes in the list is lost.' },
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
    pdfSourceTag: 'PDF Page 2–3 • Stack & Queue Internals',
    preparationPattern: {
      ruleTitle: 'Stack & Queue Selection Rule',
      template: 'LIFO Matching / Next Greater -> Stack (ArrayDeque)\nFIFO Level Order / Shortest Path -> Queue (ArrayDeque / LinkedList)',
      recallQuiz: [
        { q: 'Which two structures back Stack & Queue on Page 3?', a: 'Array and Linked List.' },
      ],
    },
  },

  'tree-implementations-and-traversals': {
    moduleId: 9,
    moduleTitle: 'Module 9: Trees and Binary Trees',
    topicId: 'tree-implementations-and-traversals',
    title: 'Tree Hierarchy (Heap, Trie, BST, AVL, Red-Black) & DFS/BFS Traversals',
    order: 1,
    difficulty: 'intermediate',
    pdfSourceTag: 'PDF Page 2–3 • Tree Representations',
    preparationPattern: {
      ruleTitle: 'Tree Traversal Pattern',
      template: 'DFS Recursion -> Subtree depth / path checks\nBFS Queue (freeze level size) -> Level-by-level traversal',
      recallQuiz: [
        { q: 'Name all 3 Tree storage implementations from PDF Page 3.', a: 'Array -> Heap\nString -> Trie\nList -> Binary Tree, BST, AVL, Red-Black, B+, Splay.' },
      ],
    },
  },

  'graph-matrix-list-bfs-dfs': {
    moduleId: 11,
    moduleTitle: 'Module 11: Graphs and Traversal',
    topicId: 'graph-matrix-list-bfs-dfs',
    title: 'Graph Representations (Adjacency Matrix vs List) & BFS/DFS Pattern',
    order: 1,
    difficulty: 'intermediate',
    pdfSourceTag: 'PDF Page 2–3 • Graph Architecture',
    preparationPattern: {
      ruleTitle: 'Graph Solving Pattern',
      template: 'Build Adjacency List O(V+E) or Matrix O(V²) -> Maintain visited[] -> Mark visited ON ENTRY before pushing to Queue.',
      recallQuiz: [
        { q: 'When do you mark a Graph node visited during BFS?', a: 'Immediately before `q.offer(neighbor)` so duplicates never flood the Queue.' },
      ],
    },
  },

  '0-1-knapsack-problem': {
    pdfSourceTag: 'PDF Page 2 • Recursion -> DP',
    preparationPattern: {
      ruleTitle: 'Recursion -> DP Conversion Pattern',
      template: '1) Write Include/Exclude recursion\n2) Identify states (i, w)\n3) Cache in DP table\n4) Traverse capacity backward for 1D O(W) space.',
      recallQuiz: [
        { q: 'Why loop capacity backward in 1D 0/1 Knapsack?', a: 'So each item is only counted at most once (0/1) rather than reused repeatedly.' },
      ],
    },
  },
};

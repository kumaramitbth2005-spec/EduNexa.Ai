const DsaTopic = require('../models/DsaTopic');

// Comprehensive 12-Topic Core DSA Curriculum (including 4-Page Handwritten PDF Notes)
const CORE_DSA_TOPICS = [
  {
    moduleId: 1,
    moduleTitle: 'Module 1: Programming Foundations',
    topicId: 'dsa-mindmap-foundations',
    title: 'DSA Master Mind-Map: Array vs Recursion Paths & Core Hierarchy',
    order: 1,
    difficulty: 'beginner',
    overview:
      'Every Data Structure and Algorithm in coding interviews grows out of two foundational pillars: Iterative Array / For-Loop structures and Recursive Tree / State-Space exploration.',
    importance:
      'Instead of memorizing disconnected algorithms, understanding how Heap uses an Array, Trie indexes Strings, and DP caches a Recursion Tree creates a clear problem-solving blueprint.',
    prerequisites: ['Variables & data types', 'For-loops and basic functions'],
    conceptEnglish:
      'Two main preparation paths connect all topics: (1) Array + For-Loop Path -> 2D Array, String, HashMap/HashSet, ArrayList, Binary Search, Sorting, Stack, Queue, Heap, Heap Sort. (2) Recursion Path -> Tree (DFS/BFS), Graph (DFS/BFS), Backtracking, Dynamic Programming (DP), Divide & Conquer, and Greedy Algorithms.',
    conceptHindi:
      'पूरे DSA को दो मुख्य रास्तों से समझा जा सकता है: पहला Array और For-Loop रास्ता (2D Array, String, HashMap, ArrayList, Binary Search, Sorting, Stack, Queue, Heap), और दूसरा Recursion रास्ता (Tree, Graph DFS/BFS, Backtracking, DP, Divide & Conquer)।',
    syntaxAndOperations:
      'Tree -> Array (Heap) | String (Trie) | List (BT, BST, AVL, Red-Black, B+, Splay)\nGraph -> Adjacency Matrix | Adjacency List\nStack & Queue -> Array | Linked List',
    stepByStepWorking:
      '1. Identify whether data matches linear Array indexing (For-Loop path) or branching choices (Recursion path).\n2. Map underlying storage (Array, Linked List, Matrix, or Adjacency List).\n3. Select matching traversal & complexity guarantees.',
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
    complexity: {
      time: 'Framework Guide: O(1) to O(n log n) iterative • O(2^n) recursive branching',
      space: 'O(1) scalar variables • O(n) auxiliary structures',
      bestCase: 'O(1)',
      worstCase: 'O(2^n)',
    },
    codeImplementations: {
      java: `// Java Foundation Demo: Iterative For-Loop Path vs Recursion Path
public class DsaMindMapDemo {
    public static int maxInArray(int[] arr) {
        int maxVal = arr[0];
        for (int i = 1; i < arr.length; i++) {
            maxVal = Math.max(maxVal, arr[i]);
        }
        return maxVal;
    }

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
    interviewQuestions: [
      { question: 'What underlying structure backs a Heap vs a Trie?', company: 'Amazon / TCS Digital', hint: 'Heap uses an Array; Trie uses String character links.' },
    ],
    practiceProblems: [
      { title: 'Running Sum of 1d Array', difficulty: 'Easy', platform: 'LeetCode 1480', link: 'https://leetcode.com/problems/running-sum-of-1d-array/' },
      { title: 'Fibonacci Number', difficulty: 'Easy', platform: 'LeetCode 509', link: 'https://leetcode.com/problems/fibonacci-number/' },
      { title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', platform: 'LeetCode 208', link: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
    ],
    summary: 'Master the Array/For-Loop branch first, then the Recursion branch—every advanced data structure (Heap, Trie, Graph, DP) builds on them.',
    nextSteps: ['Module 2: Time & Space Complexity'],
  },
  {
    moduleId: 2,
    moduleTitle: 'Module 2: Time and Space Complexity',
    topicId: 'big-o-notation-analysis',
    title: 'Time & Space Complexity + Core Arrays Notes (Complete PDF Guide)',
    order: 1,
    difficulty: 'beginner',
    overview:
      'Time Complexity measures how execution steps grow as input size (n) increases.\n' +
      'Space Complexity measures total memory consumed, with interviews focusing on Auxiliary (Extra) Space.\n\n' +
      'Covers all 4 pages of the lecture PDF: Asymptotic Notations, Loop Tracing (i-vi), Auxiliary Space & Recursion Trees, DSA Mind-Map, Contiguous Array Memory, == vs equals, Arrays.*, and ArrayList.',
    importance:
      'Every coding interview expects you to analyze Time Complexity using Worst-Case Big-O O( ), evaluate Auxiliary Space accurately,\n' +
      'and choose efficient Data Structures (Arrays, ArrayList, Stack, Queue, HashMap, Tree, Graph) cleanly.',
    prerequisites: ['Basic loops and conditional statements', 'Logarithm intuition (log2(16)=4, log2(2^10)=10)'],
    conceptEnglish:
      '1. Always evaluate Worst-Case Big-O O( ) for interview guarantees.\n' +
      '2. Track loop initial values + update rules carefully (avoid the i = 0 with *= infinite loop trap!).\n' +
      '3. Count Extra (Auxiliary) Space separately: Variables take O(1), while Array, String, Stack, Queue, HashMap, and HashSet take O(n).\n' +
      '4. Understand underlying memory: contiguous int (4 bytes) vs char (2 bytes), Stack vs Heap references, == vs equals(), Arrays.* helpers, and ArrayList.',
    conceptHindi:
      '1. इंटरव्यू में हमेशा Worst Case यानी Big-O notation O( ) देखा जाता है।\n' +
      '2. लूप में i++ हो तो O(n), i *= 2 (जब i >= 1 हो) तो O(log n) होता है।\n' +
      '3. सावधानी: यदि i = 0 से शुरू करके i *= 5 करेंगे तो 0 * 5 = 0 होने से Infinite Loop बन जाएगा।\n' +
      '4. Auxiliary Space का मतलब Extra Space है (Variable, Array, String, Stack, Queue, HashMap, HashSet)।\n' +
      '5. Non-primitive में == हमेशा reference (मेमोरी पता) चेक करता है, जबकि equals() मान (value) चेक करता है।',
    syntaxAndOperations:
      'Growth Order (Fastest -> Slowest):\n' +
      'O(1) -> O(log n) -> O(n) -> O(n log n) -> O(n^2) -> O(c^n) -> O(n!)\n\n' +
      'Asymptotic Cases:\n' +
      'Worst Case   -> Big-O   -> O( )\n' +
      'Average Case -> Theta   -> Θ( )\n' +
      'Best Case    -> Omega   -> Ω( )',
    stepByStepWorking:
      '1. Check loop start & update rule (avoid i=0 with *=).\n2. Count iterations for each loop.\n3. Multiply nested loops; add sequential loops.\n4. Drop constants & non-dominant terms.',
    dryRun: {
      input: 'Examples i-vi from Notes (n = 1000) + Binary Search',
      steps: [
        { step: 1, state: 'i=1..n; i++', explanation: 'Linear O(n): 1000 steps' },
        { step: 2, state: 'i=1..n; j=1..n', explanation: 'Quadratic O(n^2): 1,000,000 steps' },
        { step: 3, state: 'i=1..n; i*=2', explanation: 'Logarithmic O(log2 n): ~10 steps (2^10 = 1024)' },
        { step: 4, state: 'i=0..n; i*=5', explanation: 'INFINITE LOOP TRAP: 0 * 5 = 0 forever! Must start at i = 1 for O(log n).' },
        { step: 5, state: 'i=1..n (i++) + j=1..n (j*=2)', explanation: 'Linearithmic O(n log n): 1000 * 10 = ~10,000 steps' },
      ],
      output: 'Always trace both loop condition AND starting value before claiming O(log n).',
    },
    complexity: {
      time: 'O(1) / O(log n) / O(n) / O(n log n) / O(n^2) / O(2^n)',
      space: 'O(1) loop counters',
      bestCase: 'O(1) (Omega)',
      worstCase: 'Big-O upper bound',
    },
    codeImplementations: {
      java: `// Java Loop Complexity Patterns (i-vi) & Binary Search
public class ComplexityDemo {
    public static void traceLoops(int n) {
        // i) O(n)
        for (int i = 1; i <= n; i++) {}
        // ii) O(n^2)
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j++) {}
        }
        // iii) O(log n) - Note start at i = 1 (i = 0 with *= would loop infinitely!)
        for (int i = 1; i <= n; i *= 2) {}
        // v) O(n log n)
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j *= 2) {}
        }
    }

    public static int binarySearch(int[] arr, int target) {
        int low = 0, high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) return mid;
            else if (arr[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}`,
      cpp: `// C++ Binary Search O(log n)
int binarySearch(const std::vector<int>& arr, int target) {
    int low = 0, high = (int)arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
      python: `# Python Binary Search O(log n)
def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      javascript: `// JS Binary Search O(log n)
function binarySearch(arr, target) {
  let low = 0, high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor(low + (high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'for (int i = 1; i <= n; i *= 2)', explanation: 'Doubling iterator reaches n in log2(n) iterations; starting at 0 would cause an infinite loop!' },
      { lineOrBlock: 'int mid = low + (high - low) / 2;', explanation: 'Safely halves search range in O(log n) without integer overflow.' },
    ],
    commonMistakes: [
      'Initializing loop index to 0 when updating with `i *= 2` or `i *= 5` — causes an infinite loop since 0 * k = 0!',
      'Using `(low + high) / 2` which overflows 32-bit int when inputs exceed 2^30.',
    ],
    interviewQuestions: [
      { question: 'Why does `for (int i = 0; i <= n; i *= 5)` NOT run in O(log n)?', company: 'TCS / Infosys', hint: '0 multiplied by 5 is always 0, creating an infinite loop.' },
      { question: 'Compare Big-O, Theta, and Omega notations.', company: 'Google / Microsoft', hint: 'Worst case (Big-O), Average tight bound (Theta), Best case lower bound (Omega).' },
    ],
    practiceProblems: [
      { title: 'Binary Search', difficulty: 'Easy', platform: 'LeetCode 704', link: 'https://leetcode.com/problems/binary-search/' },
      { title: 'Search in Rotated Sorted Array', difficulty: 'Medium', platform: 'LeetCode 33', link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
    ],
    summary: 'Trace start values + update rules across single, nested, multiplicative, and n log n loops, focusing on Worst-Case Big-O.',
    nextSteps: ['Module 2: Space Complexity & Auxiliary Space'],
  },
  {
    moduleId: 2,
    moduleTitle: 'Module 2: Time and Space Complexity',
    topicId: 'space-complexity-auxiliary',
    title: 'Space Complexity, Auxiliary Space & Recursion Trees (2^n / 3^n)',
    order: 2,
    difficulty: 'beginner',
    overview:
      'Space Complexity counts total memory used, while Auxiliary Space counts only EXTRA temporary memory created beyond the input—covering Variables, Arrays, Strings, Stack (explicit or recursion call stack), Queue, HashMap, and HashSet.',
    importance:
      'Crucial for distinguishing In-Place O(1) algorithms from Out-Place O(n) algorithms and calculating implicit call-stack space in recursive trees.',
    prerequisites: ['Big O Notation', 'Basic memory concepts'],
    conceptEnglish:
      'In-place means O(1) Auxiliary Space (variables only). Out-place allocates extra Array, String, Stack, Queue, HashMap, or HashSet storage. Even without explicit collections, binary/ternary Recursion Trees (O(2^n) / O(3^n) time) consume O(n) stack depth.',
    conceptHindi:
      'Auxiliary Space वह अतिरिक्त मेमोरी है जो एल्गोरिदम इनपुट के अलावा बनाता है (Variable, Array, String, Stack, Queue, HashMap, HashSet)। केवल Variables से हल होने वाले तरीके In-Place O(1) कहलाते हैं।',
    syntaxAndOperations:
      'Auxiliary Space Sources: Variables | Array | String | Stack | Queue | HashMap | HashSet\nRecursion Tree Level Nodes: 2^0, 2^1, 2^2, 2^3... -> Time O(2^n), Stack Depth O(n)',
    stepByStepWorking:
      '1. List extra allocations (Variable=O(1), Collections=O(n)).\n2. Add max simultaneous Recursion Call Stack frames.\n3. Check if In-Place optimization can replace extra Array/Map.',
    dryRun: {
      input: 'Fibonacci f(5) Naive Recursion Tree vs Iterative Variables',
      steps: [
        { step: 1, state: 'Level 0: f(5)', explanation: 'Branches into f(4) & f(3) (2^1 calls)' },
        { step: 2, state: 'Depth vs Total Calls', explanation: 'Max active call stack height is O(n), while total branching work is O(2^n)' },
        { step: 3, state: 'In-Place Variables', explanation: 'Using prev2 & prev1 drops Space to O(1) and Time to O(n)' },
      ],
      output: 'Time O(2^n), Stack O(n) -> Optimized Time O(n), Aux Space O(1)',
    },
    complexity: {
      time: 'O(2^n) / O(3^n) exponential tree -> O(n) with DP',
      space: 'O(n) Stack/Array/HashMap -> O(1) In-Place variables',
      bestCase: 'O(1)',
      worstCase: 'O(n)',
    },
    codeImplementations: {
      java: `// Java Space Complexity Comparison: Recursive O(n) Stack vs Out-Place Array O(n) vs In-Place O(1)
public class SpaceComplexityDemo {
    public static int fibRecursive(int n) {
        if (n <= 1) return n;
        return fibRecursive(n - 1) + fibRecursive(n - 2); // Stack O(n)
    }
    public static int fibVariables(int n) {
        if (n <= 1) return n;
        int a = 0, b = 1; // Scalar variables only -> In-place O(1) Aux Space
        for (int i = 2; i <= n; i++) {
            int c = a + b;
            a = b;
            b = c;
        }
        return b;
    }
}`,
      cpp: `int fibVariables(int n) {
    if (n <= 1) return n;
    int a = 0, b = 1;
    for (int i = 2; i <= n; ++i) { int c = a + b; a = b; b = c; }
    return b;
}`,
      python: `def fib_variables(n):
    if n <= 1: return n
    a, b = 0, 1
    for _ in range(2, n + 1): a, b = b, a + b
    return b`,
      javascript: `function fibVariables(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'int a = 0, b = 1;', explanation: 'Uses only fixed scalar variables -> O(1) Auxiliary In-Place space.' },
    ],
    commonMistakes: [
      'Forgetting Recursion Call Stack frames when calculating Auxiliary Space.',
    ],
    interviewQuestions: [
      { question: 'Differentiate Space Complexity and Auxiliary Space.', company: 'Adobe / Capgemini', hint: 'Total Space includes input; Auxiliary Space is only extra temporary memory.' },
    ],
    practiceProblems: [
      { title: 'Climbing Stairs', difficulty: 'Easy', platform: 'LeetCode 70', link: 'https://leetcode.com/problems/climbing-stairs/' },
      { title: 'Reverse String', difficulty: 'Easy', platform: 'LeetCode 344', link: 'https://leetcode.com/problems/reverse-string/' },
    ],
    summary: 'Track all 7 sources of Auxiliary Space (Variables, Array, String, Stack, Queue, HashMap, HashSet) and prefer O(1) In-Place solutions where feasible.',
    nextSteps: ['Module 3: Arrays Internals & ArrayList'],
  },
  {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'arrays-memory-and-utilities',
    title: 'Arrays Memory Model, Declarations, == vs equals & Arrays Methods',
    order: 1,
    difficulty: 'beginner',
    overview:
      'Arrays store homogeneous elements in contiguous memory locations with fixed static size: int takes 4 bytes (100, 104, 108...), char in Java takes 2 bytes (100, 102, 104...), with references held on Stack and objects allocated on Heap.',
    importance:
      'Knowing Stack vs Heap references, == vs .equals()/Arrays.equals(), and all 10 java.util.Arrays utility methods is essential for Java coding interviews.',
    prerequisites: ['Primitive data types in Java'],
    conceptEnglish:
      'Declare via literal `int[] arr1 = {10, 20, 30};` or `new` keyword `int[] arr2 = new int[5];`. In non-primitives, `==` checks reference address while `.equals()` / `Arrays.equals()` compares content values. Essential methods: toString, deepToString, copyOf, copyOfRange, equals, deepEquals, sort, binarySearch, fill, parallelSort.',
    conceptHindi:
      'Array में डेटा लगातार मेमोरी (contiguous memory) में स्टोर होता है। Non-primitive में == मेमोरी एड्रेस चेक करता है जबकि Arrays.equals() मान (value) की तुलना करता है।',
    syntaxAndOperations:
      'Literal: int[] a = {10, 20, 30};\nNew: int[] b = new int[5];\nArrays.toString / deepToString / copyOf / copyOfRange / equals / deepEquals / sort / binarySearch / fill / parallelSort',
    stepByStepWorking:
      '1. Reference variable created on Stack; contiguous block created on Heap.\n2. Random index lookup = Base + index * elementBytes in O(1).\n3. Sort array before Arrays.binarySearch().\n4. Compare arrays using Arrays.equals() or Arrays.deepEquals().',
    dryRun: {
      input: 'int[] a = {30, 10, 20}; int[] b = Arrays.copyOf(a, 3);',
      steps: [
        { step: 1, state: 'a == b', explanation: 'false (different Heap addresses)' },
        { step: 2, state: 'Arrays.equals(a, b)', explanation: 'true (same element values)' },
        { step: 3, state: 'Arrays.sort(a); Arrays.binarySearch(a, 20)', explanation: 'Sorted to [10,20,30] -> index 1' },
      ],
      output: 'Use Arrays.equals for 1D arrays and Arrays.deepEquals for 2D arrays.',
    },
    complexity: {
      time: 'O(1) access • O(log n) binarySearch • O(n log n) sort',
      space: 'O(n) contiguous heap block',
      bestCase: 'O(1)',
      worstCase: 'O(n log n)',
    },
    codeImplementations: {
      java: `import java.util.Arrays;

public class ArraysNotesDemo {
    public static void main(String[] args) {
        int[] arr1 = {30, 10, 20};
        int[] copy = Arrays.copyOf(arr1, arr1.length);
        System.out.println("Reference (==): " + (arr1 == copy));
        System.out.println("Value (equals): " + Arrays.equals(arr1, copy));

        Arrays.sort(arr1);
        System.out.println("Sorted: " + Arrays.toString(arr1));
        System.out.println("Search 20: " + Arrays.binarySearch(arr1, 20));
    }
}`,
      cpp: `#include <algorithm>
#include <vector>
// std::sort(arr.begin(), arr.end()); std::binary_search(arr.begin(), arr.end(), 20);`,
      python: `import bisect
arr = sorted([30, 10, 20])
idx = bisect.bisect_left(arr, 20)`,
      javascript: `const arr = [30, 10, 20].sort((a, b) => a - b);`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'arr1 == copy', explanation: 'Checks Stack object references -> returns false for two separate arrays.' },
      { lineOrBlock: 'Arrays.equals(arr1, copy)', explanation: 'Compares elements one by one -> returns true.' },
    ],
    commonMistakes: [
      'Using `arr1 == arr2` to check array equality in Java.',
      'Calling `Arrays.binarySearch` on an unsorted array.',
    ],
    interviewQuestions: [
      { question: 'Difference between == and equals() in Java?', company: 'TCS / Tech Mahindra / Infosys', hint: '== checks value for primitives and reference for non-primitives; equals checks content.' },
    ],
    practiceProblems: [
      { title: 'Contains Duplicate', difficulty: 'Easy', platform: 'LeetCode 217', link: 'https://leetcode.com/problems/contains-duplicate/' },
      { title: 'Merge Sorted Array', difficulty: 'Easy', platform: 'LeetCode 88', link: 'https://leetcode.com/problems/merge-sorted-array/' },
    ],
    summary: 'Arrays deliver O(1) access via contiguous memory (int 4B, char 2B); use java.util.Arrays helpers carefully.',
    nextSteps: ['Module 3: ArrayList (Dynamic Array)'],
  },
  {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'arraylist-dynamic-array',
    title: 'ArrayList (Dynamic Array) — Internals & 12 Essential Methods',
    order: 2,
    difficulty: 'beginner',
    overview:
      'ArrayList is a dynamic, resizable array (`ArrayList<Type> list = new ArrayList<>();`) supporting automatic expansion while preserving O(1) indexed get/set and 12 core API operations.',
    importance:
      'Used pervasively across dynamic collections, adjacency lists, and recursion results. Knowing O(1) vs O(n) method costs and indexOf(-1) edge cases prevents subtle bugs.',
    prerequisites: ['Static Arrays & Wrapper Classes (Integer, String)'],
    conceptEnglish:
      'Master all 12 methods: add(e), add(idx, e), get(idx), set(idx, e), remove(idx), size(), clear(), contains(e), isEmpty(), indexOf(e) -> first index or -1, lastIndexOf(e), and toArray() -> converts list to array.',
    conceptHindi:
      'ArrayList एक डायनामिक ऐरे है जो रनटाइम पर साइज़ बदल सकता है। indexOf(element) पहला इंडेक्स या न मिलने पर -1 देता है, और toArray() लिस्ट को ऐरे में बदलता है।',
    syntaxAndOperations:
      'ArrayList<Type> list = new ArrayList<>();\nadd, add(idx,e), get, set, remove, size, clear, contains, isEmpty, indexOf, lastIndexOf, toArray',
    stepByStepWorking:
      '1. Declare with Wrapper Type <Integer>.\n2. Append via add() in O(1) amortized.\n3. Check membership with contains() or indexOf() != -1.\n4. Convert back with toArray(new Integer[0]) when needed.',
    dryRun: {
      input: 'list.add(10); list.add(20); list.add(1, 15); list.indexOf(777);',
      steps: [
        { step: 1, state: '[10, 15, 20]', explanation: 'Insert at index 1 shifts 20 right' },
        { step: 2, state: 'indexOf(777)', explanation: 'Returns -1 because element is absent' },
      ],
      output: 'Dynamic resizing with full Collection flexibility.',
    },
    complexity: {
      time: 'get/set/add(end): O(1) • add(idx)/remove/indexOf/contains: O(n)',
      space: 'O(n)',
      bestCase: 'O(1)',
      worstCase: 'O(n)',
    },
    codeImplementations: {
      java: `import java.util.*;

public class ArrayListNotesDemo {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();
        list.add(10);
        list.add(20);
        list.add(1, 15);
        System.out.println("get(1)=" + list.get(1) + ", indexOf(99)=" + list.indexOf(99));
        Integer[] arr = list.toArray(new Integer[0]);
        System.out.println(Arrays.toString(arr));
    }
}`,
      cpp: `std::vector<int> v = {10, 20}; v.insert(v.begin() + 1, 15);`,
      python: `lst = [10, 20]; lst.insert(1, 15)`,
      javascript: `const list = [10, 20]; list.splice(1, 0, 15);`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'list.indexOf(99)', explanation: 'Returns first index or -1 if absent.' },
    ],
    commonMistakes: [
      'Calling remove(value) with an `int` on ArrayList<Integer> removes by index instead of object value.',
    ],
    interviewQuestions: [
      { question: 'What is the time complexity of add(0, element) vs add(element) in ArrayList?', company: 'Amazon / PayPal', hint: 'add(end) is O(1) amortized; add(0) shifts all elements O(n).' },
    ],
    practiceProblems: [
      { title: "Pascal's Triangle", difficulty: 'Easy', platform: 'LeetCode 118', link: 'https://leetcode.com/problems/pascals-triangle/' },
      { title: 'Concatenation of Array', difficulty: 'Easy', platform: 'LeetCode 1929', link: 'https://leetcode.com/problems/concatenation-of-array/' },
    ],
    summary: 'ArrayList pairs O(1) indexed access with dynamic growth and 12 core Java API methods.',
    nextSteps: ['Module 3: Two Pointers Technique'],
  },
  {
    moduleId: 3,
    moduleTitle: 'Module 3: Arrays and Strings',
    topicId: 'two-pointers-technique',
    title: 'Two Pointers Pattern (Opposite Direction & Fast-Slow)',
    order: 3,
    difficulty: 'intermediate',
    overview:
      'The Two Pointers pattern iterates through a sorted collection or string using two indices moving in opposite or same directions.',
    importance:
      'Converts brute-force O(n^2) loops into optimal O(n) single passes with O(1) auxiliary space.',
    prerequisites: ['Big O Complexity', 'Arrays'],
    conceptEnglish:
      'Start left at 0 and right at n-1. Advance inward based on sum comparisons until pointers meet.',
    conceptHindi:
      'दो पॉइंटर्स तकनीक नेस्टेड लूप्स O(n^2) को केवल एक पास O(n) और O(1) स्पेस में हल करती है।',
    syntaxAndOperations:
      'int left = 0, right = arr.length - 1;\nwhile (left < right) { if (cond) left++; else right--; }',
    stepByStepWorking:
      '1. Ensure sorted property.\n2. Compute sum of arr[left] + arr[right].\n3. Shift left++ if sum too small, right-- if sum too large.',
    dryRun: {
      input: 'arr = [1, 2, 4, 7, 11, 15], target = 15',
      steps: [
        { step: 1, state: 'left=0(1), right=5(15)', explanation: '16 > 15 -> right--' },
        { step: 2, state: 'left=2(4), right=4(11)', explanation: '4 + 11 = 15 == Target' },
      ],
      output: '[2, 4]',
    },
    complexity: { time: 'O(N)', space: 'O(1)', bestCase: 'O(1)', worstCase: 'O(N)' },
    codeImplementations: {
      java: `public class TwoPointersDemo {
    public static int[] twoSumSorted(int[] numbers, int target) {
        int left = 0, right = numbers.length - 1;
        while (left < right) {
            int sum = numbers[left] + numbers[right];
            if (sum == target) return new int[]{left + 1, right + 1};
            else if (sum < target) left++;
            else right--;
        }
        return new int[]{};
    }
}`,
      cpp: `std::vector<int> twoSum(const std::vector<int>& n, int t) { int l=0,r=n.size()-1; while(l<r){int s=n[l]+n[r]; if(s==t)return{l+1,r+1}; s<t?l++:r--;} return {}; }`,
      python: `def two_sum_sorted(nums, target):\n    l, r = 0, len(nums)-1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target: return [l+1, r+1]\n        if s < target: l += 1\n        else: r -= 1\n    return []`,
      javascript: `function twoSumSorted(nums, target){ let l=0,r=nums.length-1; while(l<r){const s=nums[l]+nums[r]; if(s===target)return[l+1,r+1]; s<target?l++:r--;} return[]; }`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'while (left < right)', explanation: 'Moves opposite pointers inward until they meet.' },
    ],
    commonMistakes: ['Applying two pointers to unsorted data without sorting first.'],
    interviewQuestions: [{ question: 'Solve Container With Most Water in O(n).', company: 'Google / Amazon', hint: 'Advance the shorter boundary inward.' }],
    practiceProblems: [
      { title: 'Two Sum II - Input Array Is Sorted', difficulty: 'Medium', platform: 'LeetCode 167', link: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/' },
      { title: 'Container With Most Water', difficulty: 'Medium', platform: 'LeetCode 11', link: 'https://leetcode.com/problems/container-with-most-water/' },
    ],
    summary: 'Two pointers reduce O(n^2) quadratic scans into O(n) single passes with O(1) space.',
    nextSteps: ['Module 4: Recursion & Backtracking'],
  },
  {
    moduleId: 4,
    moduleTitle: 'Module 4: Recursion and Backtracking',
    topicId: 'recursion-trees-backtracking',
    title: 'Recursion Trees (2^n / 3^n), Call Stack & Backtracking Pattern',
    order: 1,
    difficulty: 'intermediate',
    overview:
      'Recursion builds the Tree, Graph DFS, Backtracking, Divide & Conquer, and Dynamic Programming branches using base cases and choice trees.',
    importance:
      'Drawing the Recursion Tree immediately exposes time complexity (2^n, 3^n) and overlapping states for DP optimization.',
    prerequisites: ['Space Complexity & Call Stack depth'],
    conceptEnglish:
      'Follow the 3-step Backtracking pattern: (1) Base case snapshot, (2) Choose option & recurse, (3) Undo choice cleanly.',
    conceptHindi:
      'Recursion में Base Case और Backtracking (Undo) सबसे महत्वपूर्ण हैं। हर कदम पर 2 विकल्प होने पर 2^n पेड़ बनता है।',
    syntaxAndOperations: 'Base Case -> Loop Choices -> Pick -> Recurse -> Unpick (Backtrack)',
    stepByStepWorking: '1. Clone path when idx == length.\n2. Include element and recurse.\n3. Remove last element before exclude branch.',
    dryRun: {
      input: 'Subsets of [1, 2]',
      steps: [
        { step: 1, state: 'Pick 1 -> [1]', explanation: 'Explore [1,2] and [1]' },
        { step: 2, state: 'Backtrack -> []', explanation: 'Explore [2] and []' },
      ],
      output: '[[1,2], [1], [2], []]',
    },
    complexity: { time: 'O(2^n) / O(3^n)', space: 'O(n) Recursion Stack depth', bestCase: 'O(1)', worstCase: 'O(2^n)' },
    codeImplementations: {
      java: `import java.util.*;
public class SubsetsBacktracking {
    public static void backtrack(int[] nums, int idx, List<Integer> path, List<List<Integer>> res) {
        if (idx == nums.length) { res.add(new ArrayList<>(path)); return; }
        path.add(nums[idx]);
        backtrack(nums, idx + 1, path, res);
        path.remove(path.size() - 1);
        backtrack(nums, idx + 1, path, res);
    }
}`,
      cpp: `void dfs(int i, const vector<int>& nums, vector<int>& cur, vector<vector<int>>& out) { if(i==nums.size()){out.push_back(cur);return;} cur.push_back(nums[i]); dfs(i+1,nums,cur,out); cur.pop_back(); dfs(i+1,nums,cur,out); }`,
      python: `def subsets(nums):\n    res, path = [], []\n    def dfs(i):\n        if i == len(nums): res.append(path[:]); return\n        path.append(nums[i]); dfs(i+1); path.pop(); dfs(i+1)\n    dfs(0); return res`,
      javascript: `function subsets(nums){ const res=[],path=[]; const dfs=(i)=>{ if(i===nums.length){res.push([...path]);return;} path.push(nums[i]);dfs(i+1);path.pop();dfs(i+1); }; dfs(0); return res; }`,
    },
    lineByLineExplanation: [
      { lineOrBlock: 'res.add(new ArrayList<>(path));', explanation: 'Creates an immutable snapshot before backtracking mutates `path`.' },
    ],
    commonMistakes: ['Saving direct `path` reference instead of cloning `new ArrayList<>(path)`.'],
    interviewQuestions: [{ question: 'How many subsets exist for N distinct numbers?', company: 'Amazon', hint: '2^N from binary Include/Exclude choices.' }],
    practiceProblems: [
      { title: 'Subsets', difficulty: 'Medium', platform: 'LeetCode 78', link: 'https://leetcode.com/problems/subsets/' },
      { title: 'Permutations', difficulty: 'Medium', platform: 'LeetCode 46', link: 'https://leetcode.com/problems/permutations/' },
    ],
    summary: 'Recursion trees analyze c^n work and prepare the transition into Dynamic Programming.',
    nextSteps: ['Module 6: Linked Lists'],
  },
  {
    moduleId: 6,
    moduleTitle: 'Module 6: Linked Lists',
    topicId: 'reverse-linked-list',
    title: 'Linked List Reversal (Iterative and Recursive)',
    order: 1,
    difficulty: 'beginner',
    overview:
      'In-place linked list reversal redirects next pointers backward using prev, curr, and nextTemp without extra memory.',
    importance:
      'Core pointer manipulation technique behind Palindrome Linked List, Reverse k-Group, and LRU structures.',
    prerequisites: ['Node struct & Heap references'],
    conceptEnglish:
      'Maintain prev=null and curr=head. Save curr.next, reverse curr.next = prev, advance prev and curr.',
    conceptHindi: 'prev, curr और next पॉइंटर्स से लिंक्ड लिस्ट को O(n) टाइम और O(1) स्पेस में उलटा जाता है।',
    syntaxAndOperations: 'ListNode prev = null, curr = head;\nwhile (curr != null) { nxt = curr.next; curr.next = prev; prev = curr; curr = nxt; }',
    stepByStepWorking: '1. Save next node.\n2. Flip curr.next = prev.\n3. Advance prev & curr.',
    dryRun: {
      input: '1 -> 2 -> 3 -> null',
      steps: [
        { step: 1, state: 'prev=null, curr=1', explanation: '1 -> null, prev=1, curr=2' },
        { step: 2, state: 'prev=1, curr=2', explanation: '2 -> 1 -> null, prev=2, curr=3' },
      ],
      output: '3 -> 2 -> 1 -> null',
    },
    complexity: { time: 'O(N)', space: 'O(1)', bestCase: 'O(1)', worstCase: 'O(N)' },
    codeImplementations: {
      java: `class ListNode { int val; ListNode next; ListNode(int v){val=v;} }
public class ReverseLinkedList {
    public static ListNode reverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }
}`,
      cpp: `ListNode* reverseList(ListNode* head) { ListNode *p=nullptr,*c=head; while(c){auto n=c->next; c->next=p; p=c; c=n;} return p; }`,
      python: `def reverse_list(head):\n    prev, curr = None, head\n    while curr:\n        nxt = curr.next; curr.next = prev; prev = curr; curr = nxt\n    return prev`,
      javascript: `function reverseList(head){ let p=null,c=head; while(c){const n=c.next;c.next=p;p=c;c=n;} return p; }`,
    },
    lineByLineExplanation: [{ lineOrBlock: 'ListNode nxt = curr.next;', explanation: 'Saves remaining list before breaking pointer.' }],
    commonMistakes: ['Overwriting curr.next before capturing next node reference.'],
    interviewQuestions: [{ question: 'Reverse Nodes in Linked List in O(1) space.', company: 'Microsoft', hint: 'Iterative 3-pointer loop.' }],
    practiceProblems: [
      { title: 'Reverse Linked List', difficulty: 'Easy', platform: 'LeetCode 206', link: 'https://leetcode.com/problems/reverse-linked-list/' },
    ],
    summary: '3-pointer in-place reversal executes in O(N) time and O(1) auxiliary space.',
    nextSteps: ['Module 7: Stack & Queue'],
  },
  {
    moduleId: 7,
    moduleTitle: 'Module 7: Stack and Queue',
    topicId: 'stack-queue-array-linkedlist',
    title: 'Stack & Queue Implementations (Array vs Linked List)',
    order: 1,
    difficulty: 'beginner',
    overview:
      'Stack (LIFO) and Queue (FIFO) count as Auxiliary Space structures and are implemented underneath using either Arrays or Linked Lists.',
    importance:
      'Essential for Valid Parentheses, BFS queues, monotonic stacks, and choosing ArrayDeque over ArrayList for O(1) dequeue.',
    prerequisites: ['Arrays & Linked Lists'],
    conceptEnglish:
      'Use ArrayDeque for fast O(1) stack push/pop and queue offer/poll without LinkedList pointer overhead.',
    conceptHindi: 'Stack (LIFO) और Queue (FIFO) दोनों Array या Linked List पर आधारित होते हैं। Java में ArrayDeque सबसे तेज़ है।',
    syntaxAndOperations: 'Deque<Integer> stack = new ArrayDeque<>();\nQueue<Integer> q = new ArrayDeque<>();',
    stepByStepWorking: '1. Push/enqueue in O(1).\n2. Check isEmpty() before peek/pop.',
    dryRun: {
      input: '"({[]})"',
      steps: [{ step: 1, state: 'Push expectations ), }, ]', explanation: 'Pop on match -> empty stack at end = Valid' }],
      output: 'true',
    },
    complexity: { time: 'O(1) push/pop/offer/poll', space: 'O(n) Auxiliary Space', bestCase: 'O(1)', worstCase: 'O(1)' },
    codeImplementations: {
      java: `import java.util.*;
public class StackQueueDemo {
    public static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(')');
            else if (c == '{') st.push('}');
            else if (c == '[') st.push(']');
            else if (st.isEmpty() || st.pop() != c) return false;
        }
        return st.isEmpty();
    }
}`,
      cpp: `// std::stack<int> / std::queue<int>`,
      python: `from collections import deque`,
      javascript: `// JS Array push/pop stack`,
    },
    lineByLineExplanation: [{ lineOrBlock: 'Deque<Character> st = new ArrayDeque<>();', explanation: 'Array-backed deque offering O(1) LIFO and FIFO.' }],
    commonMistakes: ['Using list.remove(0) on ArrayList for a Queue (O(n) shift).'],
    interviewQuestions: [{ question: 'How are Stack and Queue implemented internally?', company: 'Tech Mahindra / Capgemini', hint: 'Via contiguous Array or Linked List nodes.' }],
    practiceProblems: [
      { title: 'Valid Parentheses', difficulty: 'Easy', platform: 'LeetCode 20', link: 'https://leetcode.com/problems/valid-parentheses/' },
      { title: 'Daily Temperatures', difficulty: 'Medium', platform: 'LeetCode 739', link: 'https://leetcode.com/problems/daily-temperatures/' },
    ],
    summary: 'Stack (LIFO) and Queue (FIFO) run on Arrays or Linked Lists in O(1) per operation.',
    nextSteps: ['Module 9: Trees & Tree Implementations'],
  },
  {
    moduleId: 9,
    moduleTitle: 'Module 9: Trees and Binary Trees',
    topicId: 'tree-implementations-and-traversals',
    title: 'Tree Hierarchy (Heap, Trie, BST, AVL, Red-Black) & DFS/BFS Traversals',
    order: 1,
    difficulty: 'intermediate',
    overview:
      'Trees divide into Array-backed Heap, String-backed Trie, and List/Node-linked Binary Tree, BST, AVL, Red-Black, B+, and Splay trees—traversed via DFS Recursion or BFS Queue.',
    importance:
      'Bridges structural understanding of Java Collections (PriorityQueue Heap, TreeMap Red-Black) with core BFS/DFS interview problems.',
    prerequisites: ['Recursion & Queue'],
    conceptEnglish:
      'Use DFS Recursion for subtree height, diameter, and path problems; use BFS Queue (freezing level size) for level-order traversals.',
    conceptHindi: 'Tree के 3 रूप: Array->Heap, String->Trie, List->BT/BST/AVL/Red-Black। Traversal के लिए DFS और BFS उपयोग होते हैं।',
    syntaxAndOperations: 'DFS: recursion(left), recursion(right)\nBFS: Queue size loop level-by-level',
    stepByStepWorking: '1. Freeze q.size() per BFS level.\n2. Base case null returns 0 in DFS.',
    dryRun: {
      input: 'Tree [3,9,20,null,null,15,7]',
      steps: [{ step: 1, state: 'Level 1 [3] -> Level 2 [9,20] -> Level 3 [15,7]', explanation: 'BFS processes level by level' }],
      output: '[[3],[9,20],[15,7]]',
    },
    complexity: { time: 'O(N)', space: 'O(h) DFS / O(w) BFS', bestCase: 'O(log N)', worstCase: 'O(N)' },
    codeImplementations: {
      java: `import java.util.*;
class TreeNode { int val; TreeNode left, right; TreeNode(int v){val=v;} }
public class TreePatterns {
    public static int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
      cpp: `int maxDepth(TreeNode* r){ return r ? 1+std::max(maxDepth(r->left),maxDepth(r->right)) : 0; }`,
      python: `def max_depth(r): return 0 if not r else 1+max(max_depth(r.left), max_depth(r.right))`,
      javascript: `function maxDepth(r){ return r ? 1+Math.max(maxDepth(r.left), maxDepth(r.right)) : 0; }`,
    },
    lineByLineExplanation: [{ lineOrBlock: 'if (root == null) return 0;', explanation: 'Leaf child null check terminates DFS cleanly.' }],
    commonMistakes: ['Not saving q.size() before BFS level inner loop.'],
    interviewQuestions: [{ question: 'How are Heap and Red-Black Tree implemented?', company: 'Google / Microsoft', hint: 'Heap uses an Array; Red-Black uses self-balancing linked nodes.' }],
    practiceProblems: [
      { title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', platform: 'LeetCode 104', link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
      { title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', platform: 'LeetCode 102', link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
    ],
    summary: 'Know Heap (Array), Trie (String), BT/BST/AVL/Red-Black (Linked Nodes), and DFS/BFS patterns.',
    nextSteps: ['Module 11: Graphs & Traversals'],
  },
  {
    moduleId: 11,
    moduleTitle: 'Module 11: Graphs and Traversal',
    topicId: 'graph-matrix-list-bfs-dfs',
    title: 'Graph Representations (Adjacency Matrix vs List) & BFS/DFS Pattern',
    order: 1,
    difficulty: 'intermediate',
    overview:
      'Graphs store connections either as an Adjacency Matrix (O(V^2) space) or Adjacency List (O(V+E) space), traversed with DFS (Recursion) and BFS (Queue) plus visited tracking.',
    importance:
      'Drives Grid islands, Topological Sort, Shortest Path, and Network connectivity problems.',
    prerequisites: ['Arrays, ArrayList, Queue & Recursion'],
    conceptEnglish:
      'Convert edge lists into `List<List<Integer>>` Adjacency Lists and mark `visited[node] = true` BEFORE pushing to Queue.',
    conceptHindi: 'Graph को Adjacency Matrix (2D Array) या Adjacency List से बनाते हैं और BFS/DFS में `visited` रखते हैं।',
    syntaxAndOperations: 'List<List<Integer>> adj = new ArrayList<>();\nboolean[] visited = new boolean[V];',
    stepByStepWorking: '1. Build adjacency list.\n2. Mark start visited & push to queue.\n3. Visit unvisited neighbors in BFS.',
    dryRun: {
      input: 'V=4, Edges=[[0,1],[0,2],[1,3]]',
      steps: [{ step: 1, state: 'Queue [0] -> [1,2] -> [3]', explanation: 'Order: 0, 1, 2, 3 without revisiting cycles' }],
      output: '[0, 1, 2, 3]',
    },
    complexity: { time: 'O(V + E) List / O(V^2) Matrix', space: 'O(V + E)', bestCase: 'O(V)', worstCase: 'O(V + E)' },
    codeImplementations: {
      java: `import java.util.*;
public class GraphDemo {
    public static List<Integer> bfs(int v, List<List<Integer>> adj, int start) {
        boolean[] vis = new boolean[v];
        Queue<Integer> q = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        vis[start] = true; q.offer(start);
        while (!q.isEmpty()) {
            int cur = q.poll(); out.add(cur);
            for (int nxt : adj.get(cur)) if (!vis[nxt]) { vis[nxt] = true; q.offer(nxt); }
        }
        return out;
    }
}`,
      cpp: `// C++ Adjacency List BFS`,
      python: `# Python Adjacency List BFS`,
      javascript: `// JS Adjacency List BFS`,
    },
    lineByLineExplanation: [{ lineOrBlock: 'vis[nxt] = true; q.offer(nxt);', explanation: 'Marks visited on push so duplicates never re-enter Queue.' }],
    commonMistakes: ['Marking visited on pop instead of on push, causing duplicate queue entries.'],
    interviewQuestions: [{ question: 'Adjacency Matrix vs Adjacency List space tradeoff?', company: 'Amazon / Meta', hint: 'Matrix is O(V^2); List is O(V+E).' }],
    practiceProblems: [
      { title: 'Number of Islands', difficulty: 'Medium', platform: 'LeetCode 200', link: 'https://leetcode.com/problems/number-of-islands/' },
      { title: 'Course Schedule', difficulty: 'Medium', platform: 'LeetCode 207', link: 'https://leetcode.com/problems/course-schedule/' },
    ],
    summary: 'Pair Adjacency Lists O(V+E) or 2D Matrix grids with visited[] + BFS/DFS.',
    nextSteps: ['Module 13: Dynamic Programming'],
  },
  {
    moduleId: 13,
    moduleTitle: 'Module 13: Dynamic Programming',
    topicId: '0-1-knapsack-problem',
    title: '0/1 Knapsack Problem (Memoization & 2D/1D Tabulation)',
    order: 1,
    difficulty: 'advanced',
    overview:
      'Put N items into a knapsack of capacity W to maximize total value where each item can be picked at most once (0 or 1).',
    importance:
      'Demonstrates the direct Recursion Tree -> DP optimization flow from your notes: Include/Exclude choices cached into a table.',
    prerequisites: ['Recursion Trees (2^n) and 1D/2D Arrays'],
    conceptEnglish:
      'Either INCLUDE item (val[i] + dp[w - wt[i]]) or EXCLUDE it (dp[w]). Traverse capacity backwards in 1D optimization.',
    conceptHindi: 'प्रत्येक वस्तु को शामिल करें या छोड़ दें—यही 0/1 नैपसैक DP समीकरण है।',
    syntaxAndOperations: 'for (int w = capacity; w >= wt[i]; w--) dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);',
    stepByStepWorking: '1. Write Include/Exclude recursion.\n2. Replace repeated calls with 2D dp[i][w].\n3. Optimize space to 1D backwards loop.',
    dryRun: {
      input: 'wt=[1,3,4], val=[15,50,70], cap=4',
      steps: [{ step: 1, state: 'cap 4 max(15+50=65, 70)', explanation: 'Picking Item 3 alone maximizes value = 70' }],
      output: '70',
    },
    complexity: { time: 'O(N * W)', space: 'O(W) 1D optimized', bestCase: 'O(N * W)', worstCase: 'O(N * W)' },
    codeImplementations: {
      java: `public class KnapsackDemo {
    public static int knapSack(int capacity, int[] wt, int[] val) {
        int[] dp = new int[capacity + 1];
        for (int i = 0; i < wt.length; i++) {
            for (int w = capacity; w >= wt[i]; w--) {
                dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
            }
        }
        return dp[capacity];
    }
}`,
      cpp: `int knapSack(int cap, const vector<int>& wt, const vector<int>& val){ vector<int> dp(cap+1,0); for(size_t i=0;i<wt.size();++i) for(int w=cap;w>=wt[i];--w) dp[w]=max(dp[w],val[i]+dp[w-wt[i]]); return dp[cap]; }`,
      python: `def knap_sack(cap, wt, val):\n    dp=[0]*(cap+1)\n    for i in range(len(wt)):\n        for w in range(cap, wt[i]-1, -1):\n            dp[w]=max(dp[w], val[i]+dp[w-wt[i]])\n    return dp[cap]`,
      javascript: `function knapSack(cap, wt, val){ const dp=new Array(cap+1).fill(0); for(let i=0;i<wt.length;i++) for(let w=cap;w>=wt[i];w--) dp[w]=Math.max(dp[w], val[i]+dp[w-wt[i]]); return dp[cap]; }`,
    },
    lineByLineExplanation: [{ lineOrBlock: 'for (int w = capacity; w >= wt[i]; w--)', explanation: 'Backward traversal ensures each item is used at most once.' }],
    commonMistakes: ['Looping forward in 1D DP turns 0/1 Knapsack into Unbounded Knapsack.'],
    interviewQuestions: [{ question: 'Reduce Partition Equal Subset Sum to 0/1 Knapsack.', company: 'Google / Amazon', hint: 'Target capacity = Sum / 2.' }],
    practiceProblems: [
      { title: 'Partition Equal Subset Sum', difficulty: 'Medium', platform: 'LeetCode 416', link: 'https://leetcode.com/problems/partition-equal-subset-sum/' },
      { title: 'Target Sum', difficulty: 'Medium', platform: 'LeetCode 494', link: 'https://leetcode.com/problems/target-sum/' },
    ],
    summary: '0/1 Knapsack solves discrete include/exclude decisions in O(N*W) time and O(W) space.',
    nextSteps: ['Module 14: Advanced Problem Solving'],
  },
];

let ensurePromise = null;
let seededCompleted = false;

async function ensureDsaTopicsSeeded() {
  if (seededCompleted) return;
  if (ensurePromise) return ensurePromise;

  ensurePromise = (async () => {
    try {
      const ops = CORE_DSA_TOPICS.map((topic) => ({
        updateOne: {
          filter: { topicId: topic.topicId },
          update: { $set: topic },
          upsert: true,
        },
      }));
      await DsaTopic.bulkWrite(ops, { ordered: false });
      seededCompleted = true;
    } catch (err) {
      // Allow retry on transient DB startup error
      ensurePromise = null;
      console.warn('[DSA Sync] Could not auto-sync core DSA topics yet:', err.message);
    }
  })();

  return ensurePromise;
}

module.exports = {
  CORE_DSA_TOPICS,
  ensureDsaTopicsSeeded,
};

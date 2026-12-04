const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Lesson = require('./models/Lesson');
const { Assignment } = require('./models/Assignment');
const Exam = require('./models/Exam');

const COURSE_CATALOG = [
  {
    title: 'Java Programming Masterclass',
    category: 'programming',
    level: 'intermediate',
    duration: '45 hours',
    semester: 3,
    tags: ['java', 'jvm', 'oop', 'collections', 'multithreading', 'jdbc', 'programming'],
    shortDescription: 'Master modern Java from fundamental syntax and JVM internals to OOP, Collections, Multithreading, and JDBC.',
    description: 'Comprehensive university-accredited Java masterclass covering core language syntax, object-oriented architecture, exception handling, collections framework, multithreading, and database integration.',
    codeLang: 'java',
    sampleCode: `public class BankLedger {\n    public static void main(String[] args) {\n        double balance = 1500.50;\n        System.out.println("Verified Account Balance: $" + balance);\n    }\n}`,
    expectedOutput: 'Verified Account Balance: $1500.5',
    modules: [
      { title: 'JVM Architecture & Core Syntax', desc: 'JDK, JRE, JVM internals, bytecode verification, variables, and type casting.', topics: ['JVM, JRE & Bytecode Execution', 'Variables, Data Types & Type Casting'] },
      { title: 'Control Flow & Methods', desc: 'Branching, loops, recursion, and pass-by-value semantics.', topics: ['Conditional Branching & Loops', 'Methods, Overloading & Recursion'] },
      { title: 'Object-Oriented Design', desc: 'Classes, constructors, inheritance, polymorphism, encapsulation, and interfaces.', topics: ['Classes, Objects & Constructors', 'Inheritance & Runtime Polymorphism'] },
      { title: 'Collections & Exception Handling', desc: 'ArrayList, HashMap, TreeSet, checked vs unchecked exceptions.', topics: ['Java Collections Framework', 'Structured Exception Handling'] },
      { title: 'Concurrency & JDBC', desc: 'Thread lifecycle, synchronization, and relational database connectivity.', topics: ['Multithreading & Synchronization', 'JDBC & PreparedStatement'] },
    ],
  },
  {
    title: 'Python Programming & Problem Solving',
    category: 'programming',
    level: 'beginner',
    duration: '32 hours',
    semester: 1,
    tags: ['python', 'programming', 'scripting', 'oop', 'functions', 'beginner'],
    shortDescription: 'Learn Python from zero to building clean modular scripts, file processors, and object-oriented applications.',
    description: 'Beginner-friendly yet thorough Python programming course covering data types, control structures, functions, comprehensions, modules, file I/O, and OOP.',
    codeLang: 'python',
    sampleCode: `def average_score(scores):\n    return sum(scores) / len(scores) if scores else 0\n\nprint("Class Average:", average_score([88, 92, 95]))`,
    expectedOutput: 'Class Average: 91.66666666666667',
    modules: [
      { title: 'Python Foundations', desc: 'Interpreter, variables, dynamic typing, and expressions.', topics: ['Variables, Strings & Numbers', 'Lists, Tuples, Sets & Dictionaries'] },
      { title: 'Control Flow & Functions', desc: 'Loops, conditionals, lambda functions, and scope.', topics: ['Loops & Comprehensions', 'Functions, *args & **kwargs'] },
      { title: 'Modules, Files & OOP', desc: 'Context managers, JSON/CSV handling, and classes.', topics: ['File I/O & Exception Handling', 'Classes & Object-Oriented Python'] },
    ],
  },
  {
    title: 'Full-Stack Web Engineering with React & Node.js',
    category: 'web-dev',
    level: 'beginner',
    duration: '40 hours',
    semester: 4,
    tags: ['react', 'nodejs', 'express', 'mongodb', 'javascript', 'tailwind', 'rest-api', 'web'],
    shortDescription: 'Build production-ready full-stack web applications using React, Tailwind CSS, Express, MongoDB, and JWT auth.',
    description: 'Hands-on curriculum covering modern HTML5/CSS3, ES6+ JavaScript, React hooks and routing, RESTful API design with Node.js and Express, MongoDB modeling, and secure deployment.',
    codeLang: 'javascript',
    sampleCode: `const express = require('express');\nconst app = express();\napp.get('/api/status', (req, res) => res.json({ status: 'ok' }));\nconsole.log('Express route registered');`,
    expectedOutput: 'Express route registered',
    modules: [
      { title: 'Modern Frontend & React', desc: 'Semantic HTML, responsive CSS, React components, state, and hooks.', topics: ['Responsive Layouts & Tailwind CSS', 'React Hooks, Context & Routing'] },
      { title: 'Backend APIs with Node.js', desc: 'Express middleware, REST architecture, and input validation.', topics: ['Express REST APIs & Middleware', 'JWT Authentication & Security'] },
      { title: 'Database & Deployment', desc: 'MongoDB Mongoose schemas, aggregation, and cloud hosting.', topics: ['MongoDB & Mongoose Modeling', 'Production Build & Deployment'] },
    ],
  },
  {
    title: 'Data Structures & Algorithms Mastery',
    category: 'dsa',
    level: 'advanced',
    duration: '50 hours',
    semester: 5,
    tags: ['dsa', 'algorithms', 'trees', 'graphs', 'dynamic-programming', 'leetcode', 'java', 'cpp'],
    shortDescription: 'Master arrays, linked lists, trees, graphs, greedy strategies, and dynamic programming for top tech interviews.',
    description: 'Deep-dive algorithmic problem-solving course covering asymptotic complexity, sliding window, recursion, backtracking, heaps, graph traversals, Dijkstra, and dynamic programming.',
    codeLang: 'java',
    sampleCode: `int binarySearch(int[] arr, int target) {\n    int l = 0, r = arr.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return -1;\n}`,
    expectedOutput: 'Returns index of target in O(log n) time and O(1) space',
    modules: [
      { title: 'Complexity & Linear Structures', desc: 'Big-O analysis, arrays, two pointers, linked lists, stacks, and queues.', topics: ['Asymptotic Analysis & Two Pointers', 'Stacks, Queues & Linked Lists'] },
      { title: 'Trees, Heaps & Graphs', desc: 'Binary search trees, priority queues, BFS, DFS, and shortest paths.', topics: ['Binary Trees & BST Traversals', 'Graph BFS, DFS & Dijkstra'] },
      { title: 'Dynamic Programming', desc: 'Memoization, tabulation, knapsack, and LCS patterns.', topics: ['1D & 2D Dynamic Programming', 'Greedy vs DP Optimization'] },
    ],
  },
  {
    title: 'AI & Machine Learning Foundations',
    category: 'ai-ml',
    level: 'intermediate',
    duration: '42 hours',
    semester: 6,
    tags: ['ai', 'machine-learning', 'neural-networks', 'regression', 'classification', 'python'],
    shortDescription: 'Understand supervised/unsupervised learning, gradient descent, decision trees, and neural networks.',
    description: 'Structured introduction to Artificial Intelligence and Machine Learning covering linear/logistic regression, SVMs, k-means clustering, model evaluation metrics, and deep learning basics.',
    codeLang: 'python',
    sampleCode: `import math\ndef sigmoid(z):\n    return 1 / (1 + math.exp(-z))\nprint(round(sigmoid(0), 2))`,
    expectedOutput: '0.5',
    modules: [
      { title: 'Supervised Learning', desc: 'Linear regression, gradient descent, and classification models.', topics: ['Linear Regression & Gradient Descent', 'Logistic Regression & Decision Trees'] },
      { title: 'Unsupervised Learning & Evaluation', desc: 'K-Means, PCA, precision, recall, F1-score, and ROC curves.', topics: ['Clustering & Dimensionality Reduction', 'Cross-Validation & Model Metrics'] },
      { title: 'Neural Networks & LLMs', desc: 'Perceptrons, backpropagation, transformers, and prompt engineering.', topics: ['Feedforward Neural Networks', 'Transformers & Modern AI Systems'] },
    ],
  },
  {
    title: 'Database Management Systems & SQL Mastery',
    category: 'database',
    level: 'beginner',
    duration: '30 hours',
    semester: 4,
    tags: ['dbms', 'sql', 'postgresql', 'mongodb', 'normalization', 'acid', 'transactions'],
    shortDescription: 'Learn relational modeling, ER diagrams, normalization, complex SQL joins, indexing, and ACID transactions.',
    description: 'Complete DBMS & SQL curriculum covering relational algebra, ER-to-table mapping, 1NF/2NF/3NF/BCNF normalization, SQL queries, window functions, B+ trees, and concurrency control.',
    codeLang: 'sql',
    sampleCode: `SELECT department, COUNT(*) AS total_students\nFROM enrollments\nGROUP BY department\nORDER BY total_students DESC;`,
    expectedOutput: 'Grouped department enrollment counts sorted descending',
    modules: [
      { title: 'Relational Design & Normalization', desc: 'ER modeling, keys, functional dependencies, and normal forms.', topics: ['ER Diagrams & Relational Schema', 'Normalization (1NF to BCNF)'] },
      { title: 'SQL Query Mastery', desc: 'SELECT, JOINs, subqueries, aggregations, and views.', topics: ['Joins, Subqueries & Aggregations', 'Indexing & Query Optimization'] },
      { title: 'Transactions & NoSQL', desc: 'ACID properties, locking, deadlock handling, and MongoDB.', topics: ['ACID Transactions & Concurrency', 'Relational vs NoSQL Databases'] },
    ],
  },
  {
    title: 'Cloud Computing Architecture with AWS & GCP',
    category: 'cloud',
    level: 'intermediate',
    duration: '36 hours',
    semester: 6,
    tags: ['cloud', 'aws', 'gcp', 'serverless', 'iam', 'storage', 'vpc'],
    shortDescription: 'Design scalable, fault-tolerant cloud architectures with compute, object storage, VPCs, and serverless functions.',
    description: 'Practical cloud computing course covering IaaS/PaaS/SaaS models, virtual machines, IAM security, cloud storage, load balancing, auto-scaling, and serverless architectures.',
    codeLang: 'javascript',
    sampleCode: `exports.handler = async (event) => ({\n  statusCode: 200,\n  body: JSON.stringify({ message: 'Cloud function healthy' })\n});`,
    expectedOutput: '{ statusCode: 200, body: \'{"message":"Cloud function healthy"}\' }',
    modules: [
      { title: 'Cloud Fundamentals & IAM', desc: 'Shared responsibility, regions, availability zones, and IAM roles.', topics: ['Cloud Service Models & Regions', 'IAM Policies & Least Privilege'] },
      { title: 'Compute, Storage & Networking', desc: 'VMs, object storage buckets, VPC subnets, and load balancers.', topics: ['Compute Instances & Auto Scaling', 'Object Storage & Cloud Networking'] },
      { title: 'Serverless & Observability', desc: 'Serverless functions, managed databases, and Cloud Monitoring.', topics: ['Serverless Functions & Event Triggers', 'Cloud Monitoring & Cost Optimization'] },
    ],
  },
  {
    title: 'Cybersecurity, Cryptography & Ethical Hacking',
    category: 'cybersecurity',
    level: 'intermediate',
    duration: '38 hours',
    semester: 6,
    tags: ['cybersecurity', 'cryptography', 'owasp', 'security', 'hashing', 'tls'],
    shortDescription: 'Learn OWASP Top 10 defenses, symmetric/asymmetric cryptography, TLS, and secure authentication.',
    description: 'Essential cybersecurity course covering threat modeling, AES/RSA cryptography, password hashing, XSS/CSRF/SQL injection prevention, network security, and incident response.',
    codeLang: 'javascript',
    sampleCode: `const crypto = require('crypto');\nconst hash = crypto.createHash('sha256').update('EduNexa').digest('hex');\nconsole.log(hash.slice(0, 16));`,
    expectedOutput: '16-character SHA-256 hex digest prefix',
    modules: [
      { title: 'Security & Threat Modeling', desc: 'CIA triad, attack surfaces, and risk assessment.', topics: ['CIA Triad & Threat Modeling', 'Authentication & Session Security'] },
      { title: 'Applied Cryptography', desc: 'AES, RSA, SHA-256, digital signatures, and TLS handshakes.', topics: ['Symmetric & Asymmetric Encryption', 'Hashing, Signatures & TLS'] },
      { title: 'Web & Network Defense', desc: 'OWASP Top 10 mitigations, firewalls, and vulnerability scanning.', topics: ['OWASP Top 10 Prevention', 'Network Defense & Zero Trust'] },
    ],
  },
  {
    title: 'Software Engineering & System Architecture',
    category: 'software-eng',
    level: 'advanced',
    duration: '35 hours',
    semester: 5,
    tags: ['software-engineering', 'design-patterns', 'solid', 'microservices', 'testing', 'agile'],
    shortDescription: 'Master SDLC, SOLID principles, GoF design patterns, microservices, and automated testing.',
    description: 'Production software engineering course covering Agile/Scrum, UML modeling, SOLID design principles, Factory/Observer/Strategy patterns, monolith vs microservices, and unit/integration testing.',
    codeLang: 'java',
    sampleCode: `interface NotificationSender {\n    void send(String msg);\n}\nclass EmailSender implements NotificationSender {\n    public void send(String msg) { System.out.println("Email: " + msg); }\n}`,
    expectedOutput: 'Polymorphic Strategy/Dependency Inversion implementation',
    modules: [
      { title: 'SDLC & Agile Architecture', desc: 'Requirements engineering, Agile sprints, and architectural trade-offs.', topics: ['SDLC Models & Agile Workflows', 'SOLID Principles & Clean Code'] },
      { title: 'Design Patterns', desc: 'Creational, structural, and behavioral patterns in real systems.', topics: ['Singleton, Factory & Builder', 'Observer, Strategy & Adapter'] },
      { title: 'Distributed Systems & Testing', desc: 'Microservices, caching, message queues, and test pyramids.', topics: ['Monoliths vs Microservices', 'Unit, Integration & E2E Testing'] },
    ],
  },
  {
    title: 'Computer Networks & TCP/IP Protocols',
    category: 'computer-networks',
    level: 'intermediate',
    duration: '34 hours',
    semester: 5,
    tags: ['networking', 'tcp-ip', 'osi', 'http', 'dns', 'routing', 'sockets'],
    shortDescription: 'Explore OSI & TCP/IP layers, IPv4/IPv6 subnetting, routing protocols, DNS, HTTP/2, and socket programming.',
    description: 'Comprehensive Computer Networks course covering OSI 7-layer model, Ethernet & switching, IP addressing and CIDR subnetting, TCP congestion control, UDP, DNS, and HTTPS.',
    codeLang: 'python',
    sampleCode: `import socket\nhostname = socket.gethostname()\nprint("Local Hostname:", hostname)`,
    expectedOutput: 'Local Hostname: <machine-name>',
    modules: [
      { title: 'OSI & Data Link Layer', desc: 'Layering, framing, MAC addressing, and ARP.', topics: ['OSI & TCP/IP Reference Models', 'MAC Addressing, Switching & ARP'] },
      { title: 'Network & Transport Layers', desc: 'IPv4/CIDR subnetting, OSPF/BGP routing, TCP 3-way handshake.', topics: ['IP Addressing & CIDR Subnetting', 'TCP Reliability & Congestion Control'] },
      { title: 'Application Layer Protocols', desc: 'DNS resolution, HTTP/HTTPS, WebSockets, and TLS.', topics: ['DNS, DHCP & HTTP/HTTPS', 'Socket Programming Fundamentals'] },
    ],
  },
  {
    title: 'Cross-Platform Mobile App Development',
    category: 'mobile-dev',
    level: 'beginner',
    duration: '36 hours',
    semester: 6,
    tags: ['mobile', 'react-native', 'flutter', 'android', 'ios', 'ui'],
    shortDescription: 'Build responsive iOS and Android apps using component-driven layouts, navigation, local storage, and REST APIs.',
    description: 'Hands-on mobile engineering course covering responsive mobile layouts, stack/tab navigation, offline state persistence, push notifications, and app store release workflows.',
    codeLang: 'javascript',
    sampleCode: `function MobileHeader({ title }) {\n  return { type: 'Header', props: { title } };\n}\nconsole.log(MobileHeader({ title: 'EduNexa Mobile' }).props.title);`,
    expectedOutput: 'EduNexa Mobile',
    modules: [
      { title: 'Mobile UI & Navigation', desc: 'Flexbox mobile layouts, safe areas, and stack/drawer navigation.', topics: ['Responsive Mobile Layouts & Safe Areas', 'Stack, Tab & Drawer Navigation'] },
      { title: 'State, Storage & APIs', desc: 'Async storage, offline caching, and authenticated API calls.', topics: ['Local Storage & Offline Sync', 'REST APIs & Media Uploads'] },
      { title: 'Native Capabilities & Release', desc: 'Camera/file pickers, performance profiling, and store builds.', topics: ['Device Sensors & File Pickers', 'Testing & App Store Deployment'] },
    ],
  },
  {
    title: 'DevOps Engineering: Docker, Kubernetes & CI/CD',
    category: 'devops',
    level: 'advanced',
    duration: '40 hours',
    semester: 7,
    tags: ['devops', 'docker', 'kubernetes', 'cicd', 'github-actions', 'linux'],
    shortDescription: 'Automate build, test, containerization, and zero-downtime Kubernetes deployments with CI/CD pipelines.',
    description: 'Production DevOps course covering Linux shell automation, multi-stage Dockerfiles, Docker Compose, Kubernetes Pods/Services/Deployments, GitHub Actions CI/CD, and observability.',
    codeLang: 'bash',
    sampleCode: `docker build -t edunexa-api:1.0 .\ndocker run -d -p 5000:5000 edunexa-api:1.0`,
    expectedOutput: 'Containerized service running on port 5000',
    modules: [
      { title: 'Linux & Containerization', desc: 'Process management, Docker images, volumes, and networks.', topics: ['Linux Automation & Shell Scripting', 'Dockerfiles & Multi-Stage Builds'] },
      { title: 'CI/CD Pipelines', desc: 'Automated testing, linting, and artifact publishing with GitHub Actions.', topics: ['Continuous Integration Workflows', 'Automated Testing & Quality Gates'] },
      { title: 'Kubernetes Orchestration', desc: 'Pods, Deployments, Services, Ingress, and rolling updates.', topics: ['Kubernetes Pods & Deployments', 'Zero-Downtime Rolling Releases'] },
    ],
  },
  {
    title: 'Data Science, Statistics & Analytics with Python',
    category: 'data-science',
    level: 'beginner',
    duration: '38 hours',
    semester: 5,
    tags: ['data-science', 'python', 'pandas', 'numpy', 'statistics', 'visualization'],
    shortDescription: 'Analyze datasets, clean messy records, run hypothesis tests, and build visual insights with NumPy and Pandas.',
    description: 'Comprehensive Data Science foundation covering probability, descriptive & inferential statistics, NumPy vectorization, Pandas DataFrames, exploratory data analysis, and storytelling.',
    codeLang: 'python',
    sampleCode: `data = [12, 15, 18, 21, 24]\nmean = sum(data) / len(data)\nprint("Dataset Mean:", mean)`,
    expectedOutput: 'Dataset Mean: 18.0',
    modules: [
      { title: 'Statistics & Probability', desc: 'Distributions, mean/variance, p-values, and hypothesis testing.', topics: ['Descriptive Statistics & Distributions', 'Probability & Hypothesis Testing'] },
      { title: 'Data Wrangling with Pandas', desc: 'DataFrames, missing values, joins, and group-by aggregations.', topics: ['NumPy Arrays & Vectorization', 'Data Cleaning & Aggregation in Pandas'] },
      { title: 'Exploratory Data Analysis', desc: 'Correlation analysis, outlier detection, and visual reporting.', topics: ['Exploratory Data Analysis (EDA)', 'Data Visualization Best Practices'] },
    ],
  },
];

const buildLessonDocs = (courseId, teacherId, spec) => {
  const docs = [];
  let order = 1;
  spec.modules.forEach((mod, mIdx) => {
    mod.topics.forEach((topicTitle, tIdx) => {
      docs.push({
        title: topicTitle,
        description: `Comprehensive module lesson covering ${topicTitle} in ${spec.title}.`,
        course: courseId,
        teacher: teacherId,
        type: 'text',
        completionTime: 25,
        order: order++,
        moduleIndex: mIdx + 1,
        moduleTitle: mod.title,
        topicIndex: tIdx + 1,
        isPublished: true,
        isFree: mIdx === 0 && tIdx === 0,
        introduction: `Welcome to "${topicTitle}" in Module ${mIdx + 1} (${mod.title}). Understanding this topic equips you with practical skills used directly in ${spec.title} projects and technical interviews.`,
        definition: `${topicTitle} establishes the core principles, structural rules, and operational patterns required for ${mod.desc.toLowerCase()}`,
        easyExplanation: `Think of ${topicTitle} as a structured blueprint: instead of guessing how components interact, it gives you a repeatable, testable method to reason about inputs, state transitions, and outputs.`,
        detailedExplanation: `In ${spec.title}, ${topicTitle} bridges theory and production engineering. By breaking down ${mod.desc.toLowerCase()}, engineers avoid common bottlenecks, maintain clean abstractions, and verify correctness under real workloads.`,
        importantConcepts: [
          `Core mental model and invariants of ${topicTitle}`,
          `Trade-offs between simplicity, performance, and maintainability`,
          `How ${topicTitle} connects to ${mod.title}`,
        ],
        stepByStepWorking: [
          `Identify the problem boundary and requirements for ${topicTitle}.`,
          `Design the data flow, interfaces, or algorithmic structure cleanly.`,
          `Implement and test with both normal and edge-case inputs.`,
          `Review output, complexity, and error handling before integrating.`,
        ],
        syntax: spec.sampleCode,
        practicalExamples: [
          `Applying ${topicTitle} in a production ${spec.category} workflow (${spec.expectedOutput}).`,
          `Debugging an edge-case failure using structured diagnostics.`,
        ],
        realWorldApplications: [
          `Enterprise backend and platform engineering (${spec.title})`,
          `Technical interview problem solving and architecture reviews`,
        ],
        commonMistakes: [
          `Skipping input validation or edge-case checks when applying ${topicTitle}.`,
          `Confusing syntax/implementation details with underlying conceptual behavior.`,
        ],
        keyTakeaways: [
          `${topicTitle} is essential to mastering ${mod.title}.`,
          `Always verify behavior against expected output and edge cases.`,
        ],
        quizQuestions: [
          {
            question: `Which statement best describes the primary goal of "${topicTitle}"?`,
            options: [
              'Providing a structured, reliable approach to solving domain problems',
              'Bypassing all input validation and error handling',
              'Replacing testing with manual guesswork',
              'Avoiding modular architecture',
            ],
            correctAnswer: 0,
            explanation: `${topicTitle} provides structured, verifiable principles for ${mod.title}.`,
          },
          {
            question: `In ${spec.title}, when working with ${topicTitle}, what should you verify first?`,
            options: [
              'Inputs, boundary conditions, and expected outputs',
              'Only UI colors',
              'Deleting existing logs',
              'Ignoring runtime errors',
            ],
            correctAnswer: 0,
            explanation: 'Verifying inputs, edge cases, and expected outputs prevents silent defects.',
          },
        ],
      });
    });
  });
  return docs;
};

const buildExamQuestions = (spec) => {
  const baseTopics = spec.modules.flatMap((m) =>
    m.topics.map((t) => ({ moduleTitle: m.title, topicTitle: t, desc: m.desc }))
  );
  const questions = [];
  for (let i = 0; i < 50; i++) {
    const item = baseTopics[i % baseTopics.length];
    const variant = Math.floor(i / baseTopics.length) + 1;
    questions.push({
      text: `[${item.moduleTitle}] (Q${i + 1}) Which engineering practice best applies "${item.topicTitle}" (Scenario #${variant})?`,
      type: 'mcq',
      options: [
        { text: `Apply structured ${item.topicTitle} principles with validated inputs and clear invariants`, isCorrect: true },
        { text: 'Skip modular design and hardcode all runtime state', isCorrect: false },
        { text: 'Ignore edge cases and omit verification steps', isCorrect: false },
        { text: 'Disable error handling in production workflows', isCorrect: false },
      ],
      explanation: `In ${spec.title}, ${item.topicTitle} relies on validated inputs, modular design, and invariant checks (${item.desc}).`,
      marks: 1,
      difficulty: spec.level === 'advanced' ? 'hard' : spec.level === 'intermediate' ? 'medium' : 'easy',
      topic: item.topicTitle,
    });
  }
  return questions;
};

const seedAll = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB...');

  let teacher = await User.findOne({ role: { $in: ['teacher', 'admin'] } });
  if (!teacher) {
    teacher = await User.create({
      name: 'Dr. Rajesh Sharma',
      email: 'teacher@edunexa.com',
      password: 'Password123!',
      role: 'teacher',
      isEmailVerified: true,
      college: 'Indian Institute of Technology',
      branch: 'Computer Science & Engineering',
      bio: 'Senior Faculty & EduNexa Curriculum Lead.',
    });
    console.log('Created default faculty user:', teacher.email);
  }

  let createdCount = 0;
  let updatedCount = 0;

  for (const spec of COURSE_CATALOG) {
    const modulesPayload = spec.modules.map((m, mIdx) => ({
      moduleIndex: mIdx + 1,
      title: m.title,
      description: m.desc,
      topics: m.topics.map((t, tIdx) => ({
        topicIndex: tIdx + 1,
        title: t,
        summary: m.desc,
      })),
    }));

    let course = await Course.findOne({ title: spec.title });
    if (!course) {
      course = await Course.create({
        title: spec.title,
        description: spec.description,
        shortDescription: spec.shortDescription,
        category: spec.category,
        level: spec.level,
        duration: spec.duration,
        semester: spec.semester,
        tags: spec.tags,
        teacher: teacher._id,
        isPublished: true,
        isArchived: false,
        price: 0,
        isFree: true,
        rating: 4.8,
        totalRatings: 45,
        passingScore: 70,
        totalAssignments: spec.modules.length,
        totalAssessmentQuestions: 50,
        instructorSource: 'EduNexa Academic Board',
        modules: modulesPayload,
      });
      createdCount++;
    } else {
      course.category = spec.category;
      course.level = spec.level;
      course.tags = spec.tags;
      course.isPublished = true;
      course.isArchived = false;
      if (!course.modules || course.modules.length === 0) {
        course.modules = modulesPayload;
      }
      await course.save();
      updatedCount++;
    }

    const existingLessons = await Lesson.countDocuments({ course: course._id });
    if (existingLessons === 0) {
      const lessonDocs = buildLessonDocs(course._id, teacher._id, spec);
      const inserted = await Lesson.insertMany(lessonDocs);
      // Link lessons back onto course.modules[].topics[].lesson
      let idx = 0;
      course.modules.forEach((mod) => {
        mod.topics.forEach((top) => {
          if (inserted[idx]) top.lesson = inserted[idx]._id;
          idx++;
        });
      });
      await course.save();
    }

    const existingAssignments = await Assignment.countDocuments({ course: course._id });
    if (existingAssignments === 0) {
      const assignDocs = spec.modules.map((m, mIdx) => ({
        assignmentNumber: mIdx + 1,
        title: `Assignment ${mIdx + 1}: ${m.title}`,
        description: `Apply the concepts from ${m.title} (${m.topics.join(', ')}) to solve a real-world ${spec.category} task and explain your approach.`,
        course: course._id,
        moduleIndex: mIdx + 1,
        moduleTitle: m.title,
        topicTitle: m.topics[0] || m.title,
        level: mIdx === spec.modules.length - 1 ? 'final_project' : spec.level,
        type: mIdx === spec.modules.length - 1 ? 'final-project' : spec.codeLang === 'bash' ? 'descriptive' : 'programming',
        objective: `Demonstrate practical mastery of ${m.title} and apply ${m.topics.join(', ')} to a structured problem.`,
        problemStatement: `Design and implement a clean solution demonstrating ${m.title} in ${spec.title}. Include input validation, clear reasoning, and sample output (${spec.expectedOutput}).`,
        instructions: [
          'Review all topics in this module before starting.',
          'Provide well-structured code or written analysis with edge-case handling.',
          'Include sample input and expected output in your submission.',
        ],
        expectedOutput: spec.expectedOutput,
        totalMarks: 10,
        passingMarks: 6,
        createdBy: teacher._id,
        isPublished: true,
      }));
      await Assignment.insertMany(assignDocs);
      course.totalAssignments = assignDocs.length;
      await course.save();
    }

    const existingExam = await Exam.findOne({ course: course._id });
    if (!existingExam) {
      await Exam.create({
        title: `${spec.title} — Final Certification Assessment`,
        description: `50-question comprehensive assessment covering all modules of ${spec.title}. Passing score: 70%.`,
        course: course._id,
        createdBy: teacher._id,
        type: 'mcq',
        duration: 60,
        totalMarks: 50,
        passingMarks: 35,
        isPublished: true,
        shuffleQuestions: true,
        shuffleOptions: true,
        allowReview: true,
        showResultImmediately: true,
        attemptLimit: 5,
        questions: buildExamQuestions(spec),
      });
    }
  }

  const totalCourses = await Course.countDocuments({ isPublished: true, isArchived: false });
  console.log(`Seed complete: created=${createdCount}, updated=${updatedCount}, totalPublished=${totalCourses}`);
  await mongoose.disconnect();
};

seedAll().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});

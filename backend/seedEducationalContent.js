/**
 * seedEducationalContent.js
 * Seeds comprehensive Subject Notes (17-section structure) and DSA Modules (16-section structure)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const SubjectNote = require('./models/SubjectNote');
const DsaTopic = require('./models/DsaTopic');
const { CORE_DSA_TOPICS } = require('./utils/dsaCurriculumData');
const User = require('./models/User');

const seedContent = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for educational content seeding...');

    const teacher = await User.findOne({ role: 'teacher' });
    const teacherId = teacher ? teacher._id : null;

    // ── 1. SEED SUBJECT-WISE & TOPIC-WISE NOTES ──────────────────────────────
    console.log('Seeding Subject Notes...');

    const sampleSubjectNotes = [
      {
        educationLevel: 'undergraduate',
        degree: 'B.Tech',
        branch: 'Computer Science & Engineering',
        semester: 5,
        subject: 'Operating Systems',
        subjectCode: 'CS501',
        unit: 'Unit 1: Process Management & CPU Scheduling',
        topic: 'CPU Scheduling: Preemptive vs Non-Preemptive Algorithms',
        order: 1,
        introduction:
          'CPU scheduling is the fundamental operating system process that determines which of the ready processes in memory should be assigned CPU execution cycles. It directly dictates system throughput, latency, and CPU utilization.',
        simpleExplanation:
          'Think of the CPU like a single chef in a busy restaurant kitchen. CPU scheduling is the order in which the chef works on orders: does the chef finish one dish completely before starting the next (Non-preemptive), or does the chef pause when a quick order comes in (Preemptive)?',
        detailedExplanation:
          'Whenever the CPU becomes idle, the operating system must select one of the processes in the ready queue to be executed. The selection process is carried out by the short-term scheduler (or CPU scheduler). In non-preemptive scheduling, once a process is given the CPU, it retains control until it terminates or switches to the waiting state. In preemptive scheduling, the OS kernel can interrupt a currently running process when a higher-priority process arrives or when a time-slice (quantum) expires.',
        hindiExplanation:
          'सीपीयू शेड्यूलिंग ऑपरेटिंग सिस्टम का वह मुख्य नियम है जो तय करता है कि तैयार प्रक्रियाओं (processes) में से किसे और कब सीपीयू का समय दिया जाएगा। प्रीमेप्टिव शेड्यूलिंग में, अधिक प्राथमिकता वाला काम आने पर चल रहे काम को बीच में रोककर सीपीयू दूसरे काम को दिया जा सकता है।',
        definitions: [
          {
            term: 'Preemptive Scheduling',
            definition:
              'A scheduling mechanism where the OS interrupts a running process in favor of another based on priority or timer expiration.',
          },
          {
            term: 'Non-Preemptive Scheduling',
            definition:
              'A scheduling policy where a running process holds the CPU until it voluntarily yields via completion or I/O request.',
          },
          {
            term: 'Turnaround Time (TAT)',
            definition: 'The total time elapsed from process arrival to its final completion (TAT = Completion Time - Arrival Time).',
          },
          {
            term: 'Waiting Time (WT)',
            definition: 'The total time a process spends waiting in the ready queue (WT = Turnaround Time - Burst Time).',
          },
        ],
        keyConcepts: [
          'First-Come, First-Served (FCFS) suffering from Convoy Effect',
          'Shortest Job First (SJF) and its preemptive form Shortest Remaining Time First (SRTF)',
          'Round Robin (RR) with time quantum tuning',
          'Priority Scheduling and Starvation prevention via Aging',
        ],
        workingPrinciples:
          'The scheduler selects a process from the Ready Queue using algorithms like FCFS, SJF, or Round Robin. The dispatcher then performs context switching, switching to user mode, and jumping to the proper location in the program.',
        stepByStepExamples: [
          {
            title: 'Round Robin Execution Example (Quantum = 2ms)',
            description: 'Three processes P1 (Burst=5ms), P2 (Burst=3ms), P3 (Burst=1ms) arrive at Time=0.',
            steps: [
              'Time 0-2ms: P1 executes for 2ms. Remaining burst for P1 = 3ms. Ready queue: [P2, P3, P1]',
              'Time 2-4ms: P2 executes for 2ms. Remaining burst for P2 = 1ms. Ready queue: [P3, P1, P2]',
              'Time 4-5ms: P3 executes for 1ms and completes at t=5ms. Ready queue: [P1, P2]',
              'Time 5-7ms: P1 executes for 2ms. Remaining burst for P1 = 1ms. Ready queue: [P2, P1]',
              'Time 7-8ms: P2 executes for 1ms and completes at t=8ms. Ready queue: [P1]',
              'Time 8-9ms: P1 executes for 1ms and completes at t=9ms.',
            ],
          },
        ],
        realLifeApplications: [
          'Linux Completely Fair Scheduler (CFS) for desktop responsiveness',
          'Cloud hypervisors allocating vCPU cycles among Docker containers and VMs',
          'Mobile operating systems prioritizing foreground user interface thread rendering',
        ],
        advantagesAndDisadvantages: {
          advantages: [
            'Preemptive RR ensures fair time allocation and high interactive responsiveness',
            'SJF is provably optimal for minimizing average waiting time',
          ],
          disadvantages: [
            'High context switching overhead in preemptive algorithms with tiny quanta',
            'Starvation of longer processes in strict priority or SJF scheduling',
          ],
        },
        visualDiagram:
          'Gantt Chart Representation:\n[ P1 (0-2) ] -> [ P2 (2-4) ] -> [ P3 (4-5) ] -> [ P1 (5-7) ] -> [ P2 (7-8) ] -> [ P1 (8-9) ]\nAverage Waiting Time = ( (9-5) + (8-3) + (5-1) ) / 3 = (4 + 5 + 4) / 3 = 4.33 ms',
        formulas: [
          {
            name: 'Turnaround Time',
            formula: 'TAT = Completion Time - Arrival Time',
            explanation: 'Total duration spent inside the operating system.',
          },
          {
            name: 'Waiting Time',
            formula: 'WT = Turnaround Time - Burst Time',
            explanation: 'Duration spent purely in ready state waiting for execution.',
          },
        ],
        examQuestions: {
          shortAnswer: [
            'Differentiate between Preemptive and Non-Preemptive scheduling with 2 examples each.',
            'What is the Convoy Effect in FCFS scheduling?',
            'Explain how aging prevents indefinite starvation in priority scheduling.',
          ],
          longAnswer: [
            'Given processes P1, P2, P3, P4 with arrival times and burst times, draw the Gantt chart for Round Robin (q=2) and calculate the average Turnaround Time and Waiting Time.',
            'Discuss the role of the Dispatcher and explain the components of Dispatch Latency.',
          ],
          mcqs: [
            {
              question: 'Which scheduling algorithm is provably optimal in terms of minimizing average waiting time?',
              options: ['Round Robin', 'First Come First Served', 'Shortest Job First', 'Priority Scheduling'],
              answer: 'Shortest Job First',
              explanation: 'SJF schedules the shortest job first, leading to the minimal average waiting time.',
            },
            {
              question: 'In Round Robin scheduling, what happens if the time quantum is extremely large?',
              options: ['It degrades into FCFS', 'Context switches increase', 'System crashes', 'Throughput reaches 100%'],
              answer: 'It degrades into FCFS',
              explanation: 'When quantum exceeds the longest process burst time, processes execute sequentially without interruption, behaving like FCFS.',
            },
          ],
        },
        quickRevisionNotes: [
          'Preemptive: Process can be forcibly stopped (e.g. Round Robin, SRTF).',
          'Non-preemptive: Process runs until voluntary yield (e.g. FCFS, non-preemptive SJF).',
          'Aging: Gradually increasing priority of aging processes prevents starvation.',
          'FCFS suffers from the Convoy Effect where small jobs wait behind a massive CPU burst.',
        ],
        learningResources: [
          { title: 'Silberschatz OS Concepts Chapter 5', url: 'https://os-book.com', type: 'book' },
          { title: 'MIT 6.004 CPU Scheduling Lecture', url: 'https://ocw.mit.edu', type: 'video' },
        ],
        createdBy: teacherId,
      },
      {
        educationLevel: 'undergraduate',
        degree: 'B.Tech',
        branch: 'Computer Science & Engineering',
        semester: 5,
        subject: 'Database Management Systems',
        subjectCode: 'CS502',
        unit: 'Unit 2: Relational Database Design & Normalization',
        topic: 'Database Normalization: 1NF, 2NF, 3NF, and BCNF',
        order: 1,
        introduction:
          'Normalization is a systematic approach to decomposing relational tables to minimize data redundancy and eliminate undesirable update, insertion, and deletion anomalies.',
        simpleExplanation:
          'Imagine storing a student name, college address, course name, and teacher phone number in one single spreadsheet sheet. If a teacher changes phone numbers, you have to update thousands of rows! Normalization breaks this into clean, connected tables.',
        detailedExplanation:
          'Normalization organizes database tables based on functional dependencies. 1NF guarantees atomic cell values. 2NF removes partial functional dependencies on candidate keys. 3NF eliminates transitive dependencies (non-prime attribute determining another non-prime attribute). Boyce-Codd Normal Form (BCNF) is a stricter variant where for every functional dependency X -> Y, X must be a super key.',
        hindiExplanation:
          'डेटाबेस नॉर्मलाइजेशन तालिकाओं (tables) को व्यवस्थित करने की वैज्ञानिक तकनीक है जिससे डेटा का दोहराव (redundancy) कम होता है और इन्सर्ट, डिलीट और अपडेट की त्रुटियाँ समाप्त होती हैं।',
        definitions: [
          {
            term: 'Functional Dependency (X -> Y)',
            definition: 'A constraint between two sets of attributes in a relation where the value of X uniquely determines Y.',
          },
          {
            term: 'First Normal Form (1NF)',
            definition: 'A relation where every attribute contains only atomic (indivisible) values and no repeating groups.',
          },
          {
            term: 'Second Normal Form (2NF)',
            definition: 'The relation is in 1NF and no non-prime attribute is partially dependent on any candidate key.',
          },
          {
            term: 'Third Normal Form (3NF)',
            definition: 'The relation is in 2NF and no transitive dependency exists (for every X -> Y, either X is a superkey or Y is prime).',
          },
        ],
        keyConcepts: [
          'Anomalies: Insertion Anomaly, Deletion Anomaly, Update Anomaly',
          'Candidate Key vs Prime Attributes',
          'Lossless Join Decomposition property',
          'Dependency Preservation property',
        ],
        workingPrinciples:
          'Decompose non-normalized relations R into R1 and R2 using functional dependency closures, ensuring R1 ∩ R2 forms a superkey in at least one decomposed relation.',
        stepByStepExamples: [
          {
            title: 'Decomposing 2NF to 3NF',
            description: 'Relation R(EmpID, DeptID, DeptName) with FDs: EmpID -> DeptID, DeptID -> DeptName.',
            steps: [
              'EmpID is the candidate key.',
              'DeptID -> DeptName is a transitive dependency because DeptName (non-prime) is determined by DeptID (non-prime).',
              'Decompose into Table 1: Employee(EmpID, DeptID) with EmpID as primary key.',
              'Decompose into Table 2: Department(DeptID, DeptName) with DeptID as primary key.',
              'Transitive dependency is eliminated; both tables are now in 3NF.',
            ],
          },
        ],
        realLifeApplications: [
          'E-commerce order management schema dividing customers, orders, payments, and shipments',
          'Banking transaction ledgers preventing duplicate customer profile updates',
          'Enterprise ERP systems maintaining relational integrity across departments',
        ],
        advantagesAndDisadvantages: {
          advantages: [
            'Dramatically reduces data redundancy and storage footprint',
            'Prevents database update anomalies and corrupted state',
          ],
          disadvantages: [
            'High normalization levels require multiple JOINs, slightly reducing read query speed',
            'OLAP data warehouses often prefer de-normalization (Star schemas) for reporting',
          ],
        },
        visualDiagram:
          'Dependency Hierarchy:\n[ 1NF: Atomic Values ]\n   ↓ (Remove Partial Dependencies)\n[ 2NF: Full Functional Dependency ]\n   ↓ (Remove Transitive Dependencies)\n[ 3NF: No Non-Prime Determines Non-Prime ]\n   ↓ (Strict Superkey for all FDs)\n[ BCNF: Pure Determinant Superkeys ]',
        formulas: [
          {
            name: 'Lossless Decomposition Test',
            formula: 'R1 ∩ R2 -> R1 OR R1 ∩ R2 -> R2',
            explanation: 'The common attributes must form a superkey of at least one sub-relation.',
          },
        ],
        examQuestions: {
          shortAnswer: [
            'State the conditions for a relation to be in Boyce-Codd Normal Form (BCNF).',
            'Why is BCNF considered stricter than 3NF?',
            'What is a partial dependency and in which normal form is it eliminated?',
          ],
          longAnswer: [
            'Given relation R(A, B, C, D, E) with F = { A -> BC, CD -> E, B -> D, E -> A }, find candidate keys and determine the highest normal form.',
          ],
          mcqs: [
            {
              question: 'A table where non-prime attributes depend on a part of a composite primary key violates which normal form?',
              options: ['1NF', '2NF', '3NF', 'BCNF'],
              answer: '2NF',
              explanation: 'Partial dependencies on composite primary keys are strictly disallowed in 2NF.',
            },
          ],
        },
        quickRevisionNotes: [
          '1NF = Atomic values only, no repeating arrays.',
          '2NF = 1NF + No partial dependencies.',
          '3NF = 2NF + No transitive dependencies.',
          'BCNF = In every X -> Y, X must be a superkey.',
        ],
        learningResources: [
          { title: 'Navathe Database Systems 7th Edition', url: 'https://pearson.com', type: 'book' },
        ],
        createdBy: teacherId,
      },
    ];

    for (const noteData of sampleSubjectNotes) {
      await SubjectNote.findOneAndUpdate(
        { subject: noteData.subject, topic: noteData.topic },
        noteData,
        { upsert: true, new: true }
      );
    }
    console.log(`✅ Seeded ${sampleSubjectNotes.length} Comprehensive Subject Notes.`);

    // ── 2. SEED COMPLETE 14-MODULE DSA TOPICS ────────────────────────────────
    console.log('Seeding 14-Module DSA Curriculum Topics...');

    for (const dsaData of CORE_DSA_TOPICS) {
      await DsaTopic.findOneAndUpdate(
        { topicId: dsaData.topicId },
        dsaData,
        { upsert: true, new: true }
      );
    }
    console.log(`✅ Seeded ${CORE_DSA_TOPICS.length} Comprehensive DSA Curriculum Topics.`);

    console.log('\n🎉 Educational Content Seeding Complete!\n');
    await mongoose.disconnect();
  } catch (err) {
    console.error('Seeding educational content failed:', err);
    process.exit(1);
  }
};

seedContent();


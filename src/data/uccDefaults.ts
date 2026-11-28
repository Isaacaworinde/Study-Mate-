import type { ClassSession, GpaCourse, StudyBuddyResult } from '../types';

export const AMA_PROFILE = {
  name: 'Ama Asante',
  firstName: 'Ama',
  programme: 'BSc. Computer Science',
  level: 'Level 200',
  hall: 'Adehye Hall',
  avatarUrl: '/src/assets/images/ama_avatar_1795877965120.jpg',
};

export const TODAY_CLASSES: ClassSession[] = [
  {
    id: 'csc-201',
    code: 'CSC 201',
    name: 'Data Structures',
    time: '8:00 AM',
    venue: 'Science Annex, Room 2',
    accent: 'blue',
    topicHint:
      'Binary Search Trees (BST): insertion, in-order traversal, time complexity O(log n) average vs O(n) worst case, and balancing.',
  },
  {
    id: 'mth-203',
    code: 'MTH 203',
    name: 'Linear Algebra',
    time: '10:30 AM',
    venue: 'CALC, Lecture Theatre 1',
    accent: 'green',
    topicHint:
      'Eigenvalues and eigenvectors of a 2x2 matrix, characteristic polynomial det(A - lambda I) = 0, and matrix diagonalization.',
  },
  {
    id: 'sta-201',
    code: 'STA 201',
    name: 'Probability & Statistics',
    time: '2:00 PM',
    venue: 'New Exam Centre, Hall B',
    accent: 'yellow',
    topicHint:
      'Bayes Theorem, conditional probability, discrete random variables, and binomial vs Poisson distributions.',
  },
];

export const NEXT_EXAM = {
  courseCode: 'MTH 203',
  courseTitle: 'Linear Algebra',
  daysRemaining: 12,
  dateLabel: '10 Dec · 9:00 AM',
  venue: 'NEC Hall A',
};

export const STUDY_TIPS: string[] = [
  'Book a quiet spot on Floor 3 of Sam Jonah Library before 9 AM, then use 25-minute Pomodoro bursts to master past questions.',
  'Teach one CSC 201 algorithm out loud to a coursemate after lectures—explaining in your own words locks in retention.',
  'Attempt 3 past UCC exam questions under timed conditions before checking your notes so you spot weak areas early.',
  'Pair high-credit courses like MTH 203 with morning study blocks when your focus is sharpest.',
];

export const EXAMPLE_STUDY_NOTES =
  'CSC 201 Lecture 5 — Binary Search Trees (BST): A binary search tree is a rooted binary tree where each node stores a key greater than all keys in its left subtree and less than all keys in its right subtree. Searching, inserting, and deleting take O(h) time, where h is tree height. For a balanced BST, h = O(log n), giving fast O(log n) lookups. In-order traversal (Left, Root, Right) always visits keys in sorted ascending order.';

export const EXAMPLE_STUDY_RESULT: StudyBuddyResult = {
  title: 'CSC 201 · Binary Search Trees',
  mode: 'summarise',
  simpleExplanation:
    'Think of a Binary Search Tree like an organized shelf where smaller values always go left and larger values always go right, letting you cut your search space in half at every step.',
  summaryBullets: [
    'Every node obeys the BST property: left subtree keys are smaller, and right subtree keys are larger.',
    'Average search, insertion, and deletion run in O(log n) time when the tree stays balanced.',
    'An unbalanced tree (e.g., inserting already-sorted numbers) degrades into a linked list with O(n) worst-case time.',
    'In-order traversal (Left → Root → Right) prints all stored keys in sorted ascending order.',
    'Deleting a node with two children replaces it with its in-order successor (smallest key in the right subtree).',
  ],
  questions: [
    {
      question: 'Which traversal of a Binary Search Tree visits all keys in sorted ascending order?',
      options: ['Pre-order traversal', 'In-order traversal', 'Post-order traversal', 'Level-order traversal'],
      correctIndex: 1,
      explanation: 'In-order traversal visits the left subtree, then the root, then the right subtree, yielding keys from smallest to largest.',
    },
    {
      question: 'What is the average-case time complexity to search for a value in a balanced BST with n nodes?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'Each comparison eliminates roughly half of the remaining nodes, resulting in O(log n) steps.',
    },
    {
      question: 'When does a standard Binary Search Tree degrade to O(n) worst-case search time?',
      options: [
        'When keys are inserted in strictly sorted order',
        'When the tree has an even number of nodes',
        'When all leaf nodes sit at the same depth',
        'When searching for the root key',
      ],
      correctIndex: 0,
      explanation: 'Inserting sorted keys creates a skewed tree shaped like a single chain of height n.',
    },
    {
      question: 'In a valid BST, where must a key strictly smaller than the current node be placed?',
      options: ['In the right subtree', 'As the parent node', 'In the left subtree', 'Only at the root'],
      correctIndex: 2,
      explanation: 'By definition, all keys in a node’s left subtree are strictly less than the node’s key.',
    },
    {
      question: 'When deleting a BST node that has two children, which node commonly replaces it?',
      options: [
        'The root of the entire tree',
        'Its in-order successor (minimum in right subtree)',
        'Any random leaf node',
        'Its immediate left child without adjustments',
      ],
      correctIndex: 1,
      explanation: 'The in-order successor preserves the BST ordering property for both subtrees.',
    },
  ],
  isExample: true,
};

export const INITIAL_GPA_COURSES: GpaCourse[] = [
  { id: 'c1', code: 'CSC 201', credits: 3, grade: 'A' },
  { id: 'c2', code: 'MTH 203', credits: 4, grade: 'B+' },
  { id: 'c3', code: 'STA 201', credits: 3, grade: 'B' },
  { id: 'c4', code: 'GST 204', credits: 2, grade: 'B' },
];

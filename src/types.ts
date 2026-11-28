export type TabId = 'home' | 'study-buddy' | 'gpa';

export type StudyMode = 'summarise' | 'quiz' | 'explain';

export interface ClassSession {
  id: string;
  code: string;
  name: string;
  time: string;
  venue: string;
  accent: 'blue' | 'green' | 'yellow';
  topicHint: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyBuddyResult {
  title: string;
  mode: StudyMode;
  simpleExplanation: string;
  summaryBullets: string[];
  questions: QuizQuestion[];
  isExample?: boolean;
}

export type UccGrade = 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'E';

export interface GpaCourse {
  id: string;
  code: string;
  credits: number;
  grade: UccGrade;
}

export interface GpaTipItem {
  title: string;
  detail: string;
}

export interface GpaTipsResult {
  encouragement: string;
  targetNote: string;
  tips: GpaTipItem[];
}

export const UCC_GRADE_OPTIONS: ReadonlyArray<{ grade: UccGrade; points: number; label: string }> = [
  { grade: 'A', points: 4.0, label: 'A (4.0)' },
  { grade: 'B+', points: 3.5, label: 'B+ (3.5)' },
  { grade: 'B', points: 3.0, label: 'B (3.0)' },
  { grade: 'C+', points: 2.5, label: 'C+ (2.5)' },
  { grade: 'C', points: 2.0, label: 'C (2.0)' },
  { grade: 'D+', points: 1.5, label: 'D+ (1.5)' },
  { grade: 'D', points: 1.0, label: 'D (1.0)' },
  { grade: 'E', points: 0.0, label: 'E (0.0)' },
];

export const UCC_GRADE_POINTS: Record<UccGrade, number> = {
  A: 4.0,
  'B+': 3.5,
  B: 3.0,
  'C+': 2.5,
  C: 2.0,
  'D+': 1.5,
  D: 1.0,
  E: 0.0,
};

export function getUccClassification(gpa: number): string {
  if (gpa >= 3.6) return 'First Class';
  if (gpa >= 3.0) return 'Second Class Upper';
  if (gpa >= 2.5) return 'Second Class Lower';
  if (gpa >= 2.0) return 'Third Class';
  if (gpa >= 1.0) return 'Pass';
  return 'Fail';
}

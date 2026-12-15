export type DifficultyTier = 'Basic' | 'Moderate' | 'Advanced';

export type SolutionLanguage = 'en' | 'np';

export type QuestionDisplayMode = 'both' | 'en' | 'np';

export interface McqOption {
  key: string;
  html: string;
}

export interface McqData {
  answer: string;
  options: McqOption[];
}

export interface QuestionItem {
  id: string;
  no: string;
  unit: string;
  area: string;
  marks: string;
  group: string;
  groupSubtitle: string;
  qboxHtml: string;
  mcq: McqData | null;
  solwrapHtml: string;
  questionScripts: string[];
  solutionScripts: string[];
}

export interface SetSummary {
  id: string;
  number: number;
  sourceSetNumber: number;
  title: string;
  level: DifficultyTier;
  totalMarks: number;
  questionCount: number;
  mcqCount: number;
  diagramCount: number;
}

export interface ModelSetData {
  id: string;
  number: number;
  sourceSetNumber: number;
  title: string;
  level: DifficultyTier;
  totalMarks: number;
  questionCount: number;
  areas: string[];
  questions: QuestionItem[];
}

export type McqProgressMap = Record<string, Record<string, string>>;

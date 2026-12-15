export type Language = 'en' | 'ar';
export type Direction = 'across' | 'down';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface CrosswordClue {
  number: number;
  row: number;
  col: number; // col 0 = rightmost cell in RTL grid
  length: number;
  clue: string;
}

export interface CrosswordPuzzle {
  title: string;
  solution: (string | null)[][]; // 5x5 grid; null = blocked cell
  clues: {
    across: CrosswordClue[];
    down: CrosswordClue[];
  };
}

export interface QuizQuestion {
  id: number;
  topic: LocalizedText;
  question: LocalizedText;
  options: {
    en: string[];
    ar: string[];
  };
  correctIndex: number;
  explanation: LocalizedText;
  reference: LocalizedText;
}

export interface DailyPuzzle {
  puzzleNumber: number;
  crossword: CrosswordPuzzle;
  quiz: QuizQuestion[];
}

export interface MonthlyPuzzleFile {
  month: string;
  puzzles: Record<string, DailyPuzzle>;
}

export interface CrosswordProgress {
  grid: string[][];
  elapsedSeconds: number;
  completed: boolean;
}

export interface QuizProgress {
  answers: (number | null)[];
  currentIndex: number;
  completed: boolean;
}

export interface DailyProgressMap {
  [dateKey: string]: {
    crossword?: CrosswordProgress;
    quiz?: QuizProgress;
  };
}

export interface UserStats {
  currentStreak: number;
  maxStreak: number;
  lastCompletedDate: string | null;
  crosswordsSolved: number;
  bestCrosswordSeconds: number | null;
  quizzesCompleted: number;
  totalQuizCorrect: number;
  totalQuizAnswered: number;
}
export type CategoryId =
  | 'ALL'
  | 'Vocabulary & Collocations'
  | 'Grammar in Use'
  | 'Error ID & Communication';

export type QuestionCategory = Exclude<CategoryId, 'ALL'>;

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: number;
  category: QuestionCategory;
  difficulty: Difficulty;
  topic: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface WrongQuestionRecord {
  questionObj: Question;
  userChoice: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  category: string;
  difficulty: Difficulty;
  correct: string;
  accuracy: number;
  score: number;
  maxCombo: number;
  date: string;
}

export type AppScreen = 'home' | 'quiz' | 'result' | 'leaderboard' | 'bank';

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  viLabel: string;
  time: number;
  multiplier: number;
  description: string;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    viLabel: 'Khởi động',
    time: 25,
    multiplier: 1.0,
    description: '25 giây/câu · Ưu tiên câu nền tảng',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    viLabel: 'Vượt thử thách',
    time: 20,
    multiplier: 1.5,
    description: '20 giây/câu · Cân bằng các mức độ',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    viLabel: 'Chinh phục',
    time: 15,
    multiplier: 2.0,
    description: '15 giây/câu · Ưu tiên câu phân hóa',
  },
};

export interface CategoryOption {
  id: CategoryId;
  title: string;
  subtitle: string;
  count: number;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    id: 'ALL',
    title: 'Mixed Final Challenge (Tổng hợp)',
    subtitle: 'Trộn tất cả chuyên mục trọng tâm cuối kì 1',
    count: 30,
  },
  {
    id: 'Vocabulary & Collocations',
    title: 'Vocabulary & Collocations',
    subtitle: 'Từ vựng & cụm từ Unit 1 đến Unit 5',
    count: 10,
  },
  {
    id: 'Grammar in Use',
    title: 'Grammar in Use',
    subtitle: 'Thì, Modals, Linking Verbs, V-ing, Participles',
    count: 12,
  },
  {
    id: 'Error ID & Communication',
    title: 'Error ID & Communication',
    subtitle: 'Tìm lỗi sai, giao tiếp & viết lại câu',
    count: 8,
  },
];

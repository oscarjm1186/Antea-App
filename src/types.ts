export type DifficultyLevel = 'basico' | 'intermedio' | 'avanzado';

export type MathTopic = 'division' | 'algebra' | 'exponents' | 'fractions';

export type CampoFormativoId = 'saberes' | 'etica' | 'lenguajes' | 'humano';

export type AppSection = 'inicio' | 'matematicas' | 'geografia' | 'campos' | 'reto' | 'logros';

export type GeographyMode = 'geografia-mx' | 'geografia-relieve' | 'geografia-mundo';

export type CurricularCategory =
  | GeographyMode
  | 'lenguajes'
  | 'ciencias'
  | 'historia-civica'
  | 'humano-comunitario';

export interface GuidedStep {
  title: string;
  detail: string;
  formula?: string;
  visualStage: number;
}

export interface DivisionVisualData {
  kind: 'division';
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  itemName: string;
  groupName: string;
}

export interface AlgebraVisualData {
  kind: 'algebra';
  symbol: '□' | 'x';
  form: 'add' | 'sub' | 'mul' | 'two-step';
  multiplier: number; // a in a*x + b = c (1 for simple add/sub)
  constant: number; // b (positive for add, negative for sub)
  rightTotal: number; // c
  unknownValue: number;
  equationText: string;
}

export interface ExponentsVisualData {
  kind: 'exponents';
  base: number;
  exponent: 2 | 3;
  result: number;
  askType: 'value' | 'base' | 'exponent';
  expressionText: string;
}

export interface FractionsVisualData {
  kind: 'fractions';
  subtype:
    | 'compare'
    | 'equivalence'
    | 'add-same'
    | 'sub-same'
    | 'add-diff'
    | 'sub-diff'
    | 'multiply'
    | 'divide';
  num1: number;
  den1: number;
  num2?: number;
  den2?: number;
  commonDen?: number;
  resultNum: number;
  resultDen: number;
  showNumberLine?: boolean;
}

export type MathVisualData =
  | DivisionVisualData
  | AlgebraVisualData
  | ExponentsVisualData
  | FractionsVisualData;

export type MathInputMode = 'number' | 'quotient-remainder' | 'fraction' | 'multiple-choice';

export interface MathExercise {
  id: string;
  topic: MathTopic;
  level: DifficultyLevel;
  title: string;
  prompt: string;
  contextTag: string;
  inputMode: MathInputMode;
  visual: MathVisualData;
  correctNumber?: number;
  correctQuotient?: number;
  correctRemainder?: number;
  correctFraction?: { num: number; den: number };
  options?: string[];
  correctOptionIndex?: number;
  guidedSteps: GuidedStep[];
  celebrationNote: string;
}

export interface CurricularQuestion {
  id: string;
  campo: CampoFormativoId;
  category: CurricularCategory;
  level: DifficultyLevel;
  prompt: string;
  hint: string;
  visualType: 'mexico-map' | 'world-map' | 'relief' | 'campo-card';
  highlightId?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  funFact?: string;
}

export interface TopicStat {
  attempted: number;
  correct: number;
  bestStreak: number;
  currentLevel: DifficultyLevel;
}

export interface HistoryEntry {
  id: string;
  date: string;
  label: string;
  campo: CampoFormativoId;
  correct: boolean;
  starsEarned: number;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  campo: CampoFormativoId | 'general';
  targetText: string;
}

export interface AnteaProgressState {
  version: number;
  stars: number;
  streakDays: number;
  lastActiveDate: string | null;
  completedDailyDates: string[];
  mathStats: Record<MathTopic, TopicStat>;
  campoStats: Record<CampoFormativoId, { attempted: number; correct: number }>;
  geographyCorrect: number;
  unlockedBadges: Record<string, string>; // badgeId -> ISO date unlocked
  recentHistory: HistoryEntry[];
}

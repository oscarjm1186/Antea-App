import {
  AnteaProgressState,
  BadgeDef,
  CampoFormativoId,
  DifficultyLevel,
  MathTopic,
} from '../types';

const STORAGE_KEY = 'taller_antea_progress_v1';

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'primer-paso',
    title: 'Primer Descubrimiento',
    description: 'Resuelve tu primer ejercicio en el laboratorio.',
    campo: 'general',
    targetText: '1 ejercicio resuelto',
  },
  {
    id: 'maestra-equilibrio',
    title: 'Maestra del Equilibrio',
    description: 'Resuelve 5 ecuaciones correctamente en la balanza algebraica.',
    campo: 'saberes',
    targetText: '5 aciertos en Álgebra',
  },
  {
    id: 'arquitecta-potencias',
    title: 'Arquitecta de Potencias',
    description: 'Domina 5 ejercicios de cuadrados y cubos geométricos.',
    campo: 'saberes',
    targetText: '5 aciertos en Potencias',
  },
  {
    id: 'domadora-fracciones',
    title: 'Maestra de Tiras',
    description: 'Resuelve 5 retos visuales de fracciones y equivalencias.',
    campo: 'saberes',
    targetText: '5 aciertos en Fracciones',
  },
  {
    id: 'reparto-justo',
    title: 'Reparto Exacto',
    description: 'Completa 5 divisiones con reparto equitativo y residuo.',
    campo: 'saberes',
    targetText: '5 aciertos en Divisiones',
  },
  {
    id: 'exploradora-mexico',
    title: 'Exploradora de México',
    description: 'Acierta 6 retos de geografía, estados y relieve.',
    campo: 'etica',
    targetText: '6 aciertos en Geografía',
  },
  {
    id: 'poliglota-creativa',
    title: 'Voz de Lenguajes',
    description: 'Acierta 4 retos de español, náhuatl, artes o inglés.',
    campo: 'lenguajes',
    targetText: '4 aciertos en Lenguajes',
  },
  {
    id: 'corazon-comunitario',
    title: 'Corazón Comunitario',
    description: 'Acierta 4 retos de vida saludable y convivencia.',
    campo: 'humano',
    targetText: '4 aciertos en Comunidad',
  },
  {
    id: 'reto-cumplido',
    title: 'Campeona del Día',
    description: 'Completa tu primer Reto del Día transversal.',
    campo: 'general',
    targetText: '1 Reto del Día',
  },
  {
    id: 'racha-constante',
    title: 'Constancia de 3 Días',
    description: 'Estudia 3 días seguidos o reúne 150 estrellas.',
    campo: 'general',
    targetText: '3 días o 150 estrellas',
  },
];

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialProgress(): AnteaProgressState {
  return {
    version: 1,
    stars: 0,
    streakDays: 0,
    lastActiveDate: null,
    completedDailyDates: [],
    mathStats: {
      division: { attempted: 0, correct: 0, bestStreak: 0, currentLevel: 'basico' },
      algebra: { attempted: 0, correct: 0, bestStreak: 0, currentLevel: 'basico' },
      exponents: { attempted: 0, correct: 0, bestStreak: 0, currentLevel: 'basico' },
      fractions: { attempted: 0, correct: 0, bestStreak: 0, currentLevel: 'basico' },
    },
    campoStats: {
      saberes: { attempted: 0, correct: 0 },
      etica: { attempted: 0, correct: 0 },
      lenguajes: { attempted: 0, correct: 0 },
      humano: { attempted: 0, correct: 0 },
    },
    geographyCorrect: 0,
    unlockedBadges: {},
    recentHistory: [],
  };
}

export function loadProgress(): AnteaProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<AnteaProgressState>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      mathStats: { ...base.mathStats, ...(parsed.mathStats || {}) },
      campoStats: { ...base.campoStats, ...(parsed.campoStats || {}) },
      unlockedBadges: { ...(parsed.unlockedBadges || {}) },
      recentHistory: Array.isArray(parsed.recentHistory) ? parsed.recentHistory : [],
      completedDailyDates: Array.isArray(parsed.completedDailyDates)
        ? parsed.completedDailyDates
        : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: AnteaProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProgress(): AnteaProgressState {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

function updateStreak(state: AnteaProgressState): { streakDays: number; lastActiveDate: string } {
  const today = getTodayDateString();
  if (state.lastActiveDate === today) {
    return { streakDays: Math.max(1, state.streakDays), lastActiveDate: today };
  }
  const yesterday = getYesterdayDateString();
  if (state.lastActiveDate === yesterday) {
    return { streakDays: state.streakDays + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

function evaluateBadges(state: AnteaProgressState): {
  unlockedBadges: Record<string, string>;
  newlyUnlocked: BadgeDef[];
} {
  const today = getTodayDateString();
  const next = { ...state.unlockedBadges };
  const newlyUnlocked: BadgeDef[] = [];

  const totalCorrect =
    state.campoStats.saberes.correct +
    state.campoStats.etica.correct +
    state.campoStats.lenguajes.correct +
    state.campoStats.humano.correct;

  const checks: Record<string, boolean> = {
    'primer-paso': totalCorrect >= 1,
    'maestra-equilibrio': state.mathStats.algebra.correct >= 5,
    'arquitecta-potencias': state.mathStats.exponents.correct >= 5,
    'domadora-fracciones': state.mathStats.fractions.correct >= 5,
    'reparto-justo': state.mathStats.division.correct >= 5,
    'exploradora-mexico': state.geographyCorrect >= 6,
    'poliglota-creativa': state.campoStats.lenguajes.correct >= 4,
    'corazon-comunitario': state.campoStats.humano.correct >= 4,
    'reto-cumplido': state.completedDailyDates.length >= 1,
    'racha-constante': state.streakDays >= 3 || state.stars >= 150,
  };

  for (const badge of BADGE_DEFINITIONS) {
    if (checks[badge.id] && !next[badge.id]) {
      next[badge.id] = today;
      newlyUnlocked.push(badge);
    }
  }

  return { unlockedBadges: next, newlyUnlocked };
}

export function recordActivity(
  state: AnteaProgressState,
  params: {
    campo: CampoFormativoId;
    label: string;
    correct: boolean;
    mathTopic?: MathTopic;
    level?: DifficultyLevel;
    isGeography?: boolean;
    bonusStars?: number;
  }
): { nextState: AnteaProgressState; newlyUnlocked: BadgeDef[]; starsEarned: number } {
  const levelStars =
    params.level === 'avanzado' ? 20 : params.level === 'intermedio' ? 15 : 10;
  const starsEarned = (params.correct ? levelStars : 2) + (params.bonusStars || 0);
  const { streakDays, lastActiveDate } = updateStreak(state);

  const nextMathStats = { ...state.mathStats };
  if (params.mathTopic) {
    const prev = nextMathStats[params.mathTopic];
    const nextCorrect = prev.correct + (params.correct ? 1 : 0);
    const nextLevel: DifficultyLevel =
      nextCorrect >= 8 ? 'avanzado' : nextCorrect >= 4 ? 'intermedio' : prev.currentLevel;
    nextMathStats[params.mathTopic] = {
      attempted: prev.attempted + 1,
      correct: nextCorrect,
      bestStreak: params.correct ? prev.bestStreak + 1 : prev.bestStreak,
      currentLevel: params.level || nextLevel,
    };
  }

  const prevCampo = state.campoStats[params.campo];
  const nextCampoStats = {
    ...state.campoStats,
    [params.campo]: {
      attempted: prevCampo.attempted + 1,
      correct: prevCampo.correct + (params.correct ? 1 : 0),
    },
  };

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: getTodayDateString(),
    label: params.label,
    campo: params.campo,
    correct: params.correct,
    starsEarned,
  };

  const intermediate: AnteaProgressState = {
    ...state,
    stars: state.stars + starsEarned,
    streakDays,
    lastActiveDate,
    mathStats: nextMathStats,
    campoStats: nextCampoStats,
    geographyCorrect: state.geographyCorrect + (params.isGeography && params.correct ? 1 : 0),
    recentHistory: [entry, ...state.recentHistory].slice(0, 30),
  };

  const { unlockedBadges, newlyUnlocked } = evaluateBadges(intermediate);
  const nextState: AnteaProgressState = { ...intermediate, unlockedBadges };
  saveProgress(nextState);
  return { nextState, newlyUnlocked, starsEarned };
}

export function completeDailyChallenge(
  state: AnteaProgressState,
  score: number,
  total: number
): { nextState: AnteaProgressState; newlyUnlocked: BadgeDef[]; bonusStars: number } {
  const today = getTodayDateString();
  const alreadyDone = state.completedDailyDates.includes(today);
  const bonusStars = alreadyDone ? 15 : 40 + score * 5;
  const { streakDays, lastActiveDate } = updateStreak(state);

  const intermediate: AnteaProgressState = {
    ...state,
    stars: state.stars + bonusStars,
    streakDays,
    lastActiveDate,
    completedDailyDates: alreadyDone
      ? state.completedDailyDates
      : [...state.completedDailyDates, today],
    recentHistory: [
      {
        id: `daily-${Date.now()}`,
        date: today,
        label: `Reto del Día (${score}/${total} aciertos)`,
        campo: 'saberes' as CampoFormativoId,
        correct: score >= Math.ceil(total / 2),
        starsEarned: bonusStars,
      },
      ...state.recentHistory,
    ].slice(0, 30),
  };

  const { unlockedBadges, newlyUnlocked } = evaluateBadges(intermediate);
  const nextState: AnteaProgressState = { ...intermediate, unlockedBadges };
  saveProgress(nextState);
  return { nextState, newlyUnlocked, bonusStars };
}

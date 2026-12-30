import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Home, RotateCcw } from 'lucide-react';
import curriculumData from '../data/curriculumBank.json';
import { generateMathExercise } from '../data/mathGenerator';
import {
  AnteaProgressState,
  CampoFormativoId,
  CurricularQuestion,
  DifficultyLevel,
  MathExercise,
  MathTopic,
} from '../types';
import { CurricularQuestionPlayer } from './GeographyView';
import { MathLabView } from './MathLabView';

const ALL_CURRICULUM = curriculumData as CurricularQuestion[];

type DailyItem =
  | { kind: 'math'; label: string; exercise: MathExercise }
  | { kind: 'curricular'; label: string; question: CurricularQuestion };

interface DailyChallengeViewProps {
  progress: AnteaProgressState;
  onRecordMath: (params: {
    topic: MathTopic;
    level: DifficultyLevel;
    label: string;
    correct: boolean;
  }) => void;
  onRecordCurricular: (params: {
    campo: CampoFormativoId;
    label: string;
    correct: boolean;
    level: DifficultyLevel;
    isGeography?: boolean;
  }) => void;
  onFinishDaily: (score: number, total: number) => void;
  onBackHome: () => void;
}

function buildDailyMission(seedOffset: number): DailyItem[] {
  const daySeed = new Date().getDate() + seedOffset;
  const mathTopics: MathTopic[] = ['algebra', 'fractions', 'exponents', 'division'];
  const t1 = mathTopics[daySeed % mathTopics.length];
  const t2 = mathTopics[(daySeed + 1) % mathTopics.length];

  const geoQs = ALL_CURRICULUM.filter((q) => q.category.startsWith('geografia'));
  const lengQs = ALL_CURRICULUM.filter((q) => q.category === 'lenguajes');
  const otherQs = ALL_CURRICULUM.filter(
    (q) => q.category === 'ciencias' || q.category === 'humano-comunitario' || q.category === 'historia-civica'
  );

  const pickBySeed = <T,>(arr: T[], offset: number): T => arr[(daySeed + offset) % arr.length];

  return [
    {
      kind: 'math',
      label: 'Saberes · Matemáticas Visuales (1/2)',
      exercise: generateMathExercise(t1, 'basico'),
    },
    {
      kind: 'curricular',
      label: 'Ética, naturaleza y sociedades · Geografía',
      question: pickBySeed(geoQs, 0),
    },
    {
      kind: 'math',
      label: 'Saberes · Matemáticas Visuales (2/2)',
      exercise: generateMathExercise(t2, 'intermedio'),
    },
    {
      kind: 'curricular',
      label: 'Lenguajes · Español, Lenguas e Inglés',
      question: pickBySeed(lengQs, 2),
    },
    {
      kind: 'curricular',
      label: 'Ética, naturaleza y sociedades · Exploración',
      question: pickBySeed(geoQs, 5),
    },
    {
      kind: 'curricular',
      label: 'Ciencias y Vida Comunitaria',
      question: pickBySeed(otherQs, 3),
    },
  ];
}

export const DailyChallengeView: React.FC<DailyChallengeViewProps> = ({
  progress,
  onRecordMath,
  onRecordCurricular,
  onFinishDaily,
  onBackHome,
}) => {
  const [missionSeed, setMissionSeed] = useState(0);
  const items = useMemo(() => buildDailyMission(missionSeed), [missionSeed]);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [completed, setCompleted] = useState(false);
  const [pendingCurricularResult, setPendingCurricularResult] = useState<boolean>(false);

  const currentItem = items[step];

  const advance = (correct: boolean) => {
    const nextResults = [...results, correct];
    setResults(nextResults);
    setPendingCurricularResult(false);
    if (step + 1 >= items.length) {
      const score = nextResults.filter(Boolean).length;
      setCompleted(true);
      onFinishDaily(score, items.length);
    } else {
      setStep((s) => s + 1);
    }
  };

  if (completed) {
    const score = results.filter(Boolean).length;
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Award className="h-9 w-9" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-slate-900">
          ¡Reto del Día completado, Antea!
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Combinaste los 4 Campos Formativos de la Nueva Escuela Mexicana en una sola misión.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Aciertos</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {score}/{items.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Racha actual</p>
            <p className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums">
              {progress.streakDays} {progress.streakDays === 1 ? 'día' : 'días'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Estrellas</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-700 tabular-nums">
              {progress.stars}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-700"
          >
            <Home className="h-4 w-4" />
            <span>Volver al inicio</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMissionSeed((s) => s + 3);
              setStep(0);
              setResults([]);
              setCompleted(false);
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Hacer otro reto extra</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Mission Progress Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            Reto del Día · {currentItem.label}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Estación {step + 1} de {items.length}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {items.map((_, idx) => {
            const done = idx < results.length;
            const current = idx === step;
            return (
              <div
                key={idx}
                className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors ${
                  done
                    ? results[idx]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-500 text-white'
                    : current
                    ? 'border-2 border-sky-600 bg-sky-50 text-sky-900'
                    : 'border border-slate-200 bg-white text-slate-400'
                }`}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {currentItem.kind === 'math' ? (
        <MathLabView
          progress={progress}
          embeddedExercise={currentItem.exercise}
          onResult={onRecordMath}
          onEmbeddedComplete={(correct) => advance(correct)}
        />
      ) : (
        <CurricularQuestionPlayer
          question={currentItem.question}
          onAnswered={(correct) => {
            setPendingCurricularResult(correct);
            onRecordCurricular({
              campo: currentItem.question.campo,
              label: `Reto del Día: ${currentItem.label}`,
              correct,
              level: currentItem.question.level,
              isGeography: currentItem.question.category.startsWith('geografia'),
            });
          }}
          onNext={() => advance(pendingCurricularResult)}
          nextLabel={step + 1 === items.length ? 'Finalizar Reto del Día' : 'Siguiente estación'}
        />
      )}
    </div>
  );
};

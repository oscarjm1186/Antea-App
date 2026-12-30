import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import curriculumData from '../data/curriculumBank.json';
import {
  CampoFormativoId,
  CurricularCategory,
  CurricularQuestion,
  DifficultyLevel,
  GeographyMode,
} from '../types';
import { GeographyVisualSVG } from '../components/visuals/GeographyVisualSVG';

const ALL_QUESTIONS = curriculumData as CurricularQuestion[];

interface QuizPlayerProps {
  question: CurricularQuestion;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
  nextLabel?: string;
}

export const CurricularQuestionPlayer: React.FC<QuizPlayerProps> = ({
  question,
  onAnswered,
  onNext,
  nextLabel = 'Siguiente pregunta',
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  React.useEffect(() => {
    setSelected(null);
    setShowHint(false);
  }, [question.id]);

  const isAnswered = selected !== null;
  const isCorrect = selected === question.correctIndex;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    onAnswered(idx === question.correctIndex);
  };

  const hasGeoVisual =
    question.visualType === 'mexico-map' ||
    question.visualType === 'world-map' ||
    question.visualType === 'relief';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left/Top Visual & Question Card */}
      <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="font-semibold text-emerald-700 capitalize">
              Nivel {question.level}
            </span>
            <span aria-hidden="true">·</span>
            <span>Pista visual activa</span>
          </div>

          {!isAnswered && (
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-amber-800 hover:bg-amber-50 whitespace-nowrap"
            >
              <HelpCircle className="h-4 w-4 text-amber-600" />
              <span>{showHint ? 'Ocultar pista' : 'Necesito una pista'}</span>
            </button>
          )}
        </div>

        <h2 className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl">
          {question.prompt}
        </h2>

        {hasGeoVisual && (
          <GeographyVisualSVG
            visualType={question.visualType}
            highlightId={question.highlightId}
            showHintHighlight={true}
          />
        )}

        {showHint && !isAnswered && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{question.hint}</span>
          </div>
        )}

        {isAnswered && (
          <div
            className={`rounded-2xl border p-4 sm:p-5 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-rose-200 bg-rose-50/80'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              )}
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-slate-900">
                  {isCorrect
                    ? '¡Excelente respuesta, Antea!'
                    : `Casi — la respuesta correcta es: ${question.options[question.correctIndex]}`}
                </p>
                <p className="text-sm leading-relaxed text-slate-700">
                  {question.explanation}
                </p>
                {question.funFact && (
                  <p className="pt-1 text-xs font-medium text-slate-600">
                    Dato curioso: {question.funFact}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Right/Bottom Tactile Multiple-Choice Deck */}
      <aside className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 sm:p-6">
        <h3 className="font-display text-base font-bold text-slate-900">
          Selecciona una opción
        </h3>

        <div className="flex flex-col gap-2.5">
          {question.options.map((opt, idx) => {
            const isCorrectOpt = idx === question.correctIndex;
            const isPicked = selected === idx;

            let classes =
              'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
            if (isAnswered) {
              if (isCorrectOpt) {
                classes = 'border-emerald-600 bg-emerald-50 text-emerald-950';
              } else if (isPicked && !isCorrectOpt) {
                classes = 'border-rose-500 bg-rose-50 text-rose-950';
              } else {
                classes = 'border-slate-200 bg-slate-50/50 text-slate-400';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all sm:text-base ${classes}`}
              >
                <span>{opt}</span>
                <span className="shrink-0 font-mono text-xs text-slate-400">
                  {String.fromCharCode(65 + idx)}
                </span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <button
            type="button"
            onClick={onNext}
            className="mt-3 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </aside>
    </div>
  );
};

interface GeographyViewProps {
  onRecord: (params: {
    campo: CampoFormativoId;
    label: string;
    correct: boolean;
    level: DifficultyLevel;
    isGeography: boolean;
  }) => void;
}

const GEO_TABS: { id: GeographyMode; label: string }[] = [
  { id: 'geografia-mx', label: 'Estados y Capitales' },
  { id: 'geografia-relieve', label: 'Relieve y Regiones' },
  { id: 'geografia-mundo', label: 'Continentes y Océanos' },
];

export const GeographyView: React.FC<GeographyViewProps> = ({ onRecord }) => {
  const [mode, setMode] = useState<GeographyMode>('geografia-mx');
  const [index, setIndex] = useState(0);

  const questions = useMemo(
    () => ALL_QUESTIONS.filter((q) => q.category === mode),
    [mode]
  );

  const currentQuestion = questions[index % questions.length];

  const handleModeChange = (nextMode: GeographyMode) => {
    setMode(nextMode);
    setIndex(0);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Ética, naturaleza y sociedades · Exploración Geográfica
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Geografía de México y del Mundo
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {GEO_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleModeChange(t.id)}
              className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                mode === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Strip */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-emerald-600" />
          <span>
            Misión {(index % questions.length) + 1} de {questions.length}
          </span>
        </div>
        <span>Mapa interactivo con región resaltada</span>
      </div>

      {currentQuestion && (
        <CurricularQuestionPlayer
          question={currentQuestion}
          onAnswered={(correct) =>
            onRecord({
              campo: 'etica',
              label: `Geografía: ${GEO_TABS.find((t) => t.id === mode)?.label}`,
              correct,
              level: currentQuestion.level,
              isGeography: true,
            })
          }
          onNext={() => setIndex((i) => i + 1)}
        />
      )}
    </div>
  );
};

export function getQuestionsByCategory(cat: CurricularCategory): CurricularQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.category === cat);
}

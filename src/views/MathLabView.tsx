import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  checkFractionEquivalence,
  generateMathExercise,
} from '../data/mathGenerator';
import {
  AnteaProgressState,
  DifficultyLevel,
  MathExercise,
  MathTopic,
} from '../types';
import { TactileAnswerValue, TactileKeypad } from '../components/TactileKeypad';
import { BalanceScaleSVG } from '../components/visuals/BalanceScaleSVG';
import { DivisionGroupingSVG } from '../components/visuals/DivisionGroupingSVG';
import { FractionStripsSVG } from '../components/visuals/FractionStripsSVG';
import { PowerGeometrySVG } from '../components/visuals/PowerGeometrySVG';

interface MathLabViewProps {
  initialTopic?: MathTopic;
  progress: AnteaProgressState;
  onResult: (params: {
    topic: MathTopic;
    level: DifficultyLevel;
    label: string;
    correct: boolean;
  }) => void;
  embeddedExercise?: MathExercise;
  onEmbeddedComplete?: (correct: boolean) => void;
}

const TOPICS: { id: MathTopic; label: string; shortDesc: string }[] = [
  { id: 'algebra', label: 'Álgebra (Balanza)', shortDesc: 'Caja □ y letra x' },
  { id: 'fractions', label: 'Fracciones', shortDesc: 'Tiras y recta' },
  { id: 'exponents', label: 'Potencias', shortDesc: 'Cuadrados y cubos' },
  { id: 'division', label: 'Divisiones', shortDesc: 'Reparto y residuo' },
];

const LEVELS: { id: DifficultyLevel; label: string }[] = [
  { id: 'basico', label: 'Básico' },
  { id: 'intermedio', label: 'Intermedio' },
  { id: 'avanzado', label: 'Avanzado' },
];

export const MathLabView: React.FC<MathLabViewProps> = ({
  initialTopic = 'algebra',
  progress,
  onResult,
  embeddedExercise,
  onEmbeddedComplete,
}) => {
  const [topic, setTopic] = useState<MathTopic>(initialTopic);
  const [level, setLevel] = useState<DifficultyLevel>(
    progress.mathStats[initialTopic]?.currentLevel || 'basico'
  );
  const [internalExercise, setInternalExercise] = useState<MathExercise>(() =>
    generateMathExercise(initialTopic, progress.mathStats[initialTopic]?.currentLevel || 'basico')
  );

  const exercise = embeddedExercise || internalExercise;

  const [answer, setAnswer] = useState<TactileAnswerValue>({ primary: '', secondary: '' });
  const [activeSlot, setActiveSlot] = useState<'primary' | 'secondary'>('primary');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [showGuidedSteps, setShowGuidedSteps] = useState<boolean>(false);
  const [lastSubmittedNum, setLastSubmittedNum] = useState<number | null>(null);

  const resetInputs = () => {
    setAnswer({ primary: '', secondary: '' });
    setActiveSlot('primary');
    setSelectedChoice(null);
    setStatus('idle');
    setStepIndex(0);
    setShowGuidedSteps(false);
    setLastSubmittedNum(null);
  };

  const loadNewExercise = (nextTopic: MathTopic, nextLevel: DifficultyLevel) => {
    setTopic(nextTopic);
    setLevel(nextLevel);
    setInternalExercise(generateMathExercise(nextTopic, nextLevel));
    resetInputs();
  };

  // Sync reset when embeddedExercise changes in Daily Challenge
  React.useEffect(() => {
    if (embeddedExercise) {
      resetInputs();
    }
  }, [embeddedExercise?.id]);

  const visualStage =
    status === 'correct'
      ? 3
      : showGuidedSteps
      ? exercise.guidedSteps[stepIndex]?.visualStage ?? 1
      : 0;

  const evaluateAnswer = () => {
    if (status === 'correct') return;

    let isCorrect = false;
    let submittedNum: number | null = null;

    if (exercise.inputMode === 'number') {
      const val = Number(answer.primary);
      submittedNum = Number.isNaN(val) ? null : val;
      isCorrect = val === exercise.correctNumber;
    } else if (exercise.inputMode === 'quotient-remainder') {
      const q = Number(answer.primary);
      const r = Number(answer.secondary);
      isCorrect = q === exercise.correctQuotient && r === exercise.correctRemainder;
    } else if (exercise.inputMode === 'fraction' && exercise.correctFraction) {
      const n = Number(answer.primary);
      const d = Number(answer.secondary);
      isCorrect = checkFractionEquivalence(
        n,
        d,
        exercise.correctFraction.num,
        exercise.correctFraction.den
      );
    } else if (exercise.inputMode === 'multiple-choice') {
      if (selectedChoice === null) return;
      isCorrect = selectedChoice === exercise.correctOptionIndex;
    }

    setLastSubmittedNum(submittedNum);

    if (isCorrect) {
      setStatus('correct');
      setShowGuidedSteps(false);
      onResult({
        topic: exercise.topic,
        level: exercise.level,
        label: `${exercise.title} (${exercise.level})`,
        correct: true,
      });
    } else {
      setStatus('wrong');
      setShowGuidedSteps(true);
      setStepIndex(0);
      onResult({
        topic: exercise.topic,
        level: exercise.level,
        label: `${exercise.title} (${exercise.level})`,
        correct: false,
      });
    }
  };

  const renderVisual = () => {
    const v = exercise.visual;
    switch (v.kind) {
      case 'algebra':
        return (
          <BalanceScaleSVG
            key={exercise.id}
            data={v}
            visualStage={visualStage}
            isSolved={status === 'correct'}
            userGuess={lastSubmittedNum}
          />
        );
      case 'fractions':
        return (
          <FractionStripsSVG
            key={exercise.id}
            data={v}
            visualStage={visualStage}
            isSolved={status === 'correct'}
          />
        );
      case 'exponents':
        return (
          <PowerGeometrySVG
            key={exercise.id}
            data={v}
            visualStage={visualStage}
            isSolved={status === 'correct'}
          />
        );
      case 'division':
        return (
          <DivisionGroupingSVG
            key={exercise.id}
            data={v}
            visualStage={visualStage}
            isSolved={status === 'correct'}
          />
        );
    }
  };

  const currentStat = progress.mathStats[exercise.topic];

  return (
    <div className="flex flex-col gap-6">
      {/* Topic & Level Controls (Hidden when embedded inside Reto del Día) */}
      {!embeddedExercise && (
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-sky-700">
              Saberes y pensamiento científico · Laboratorio Visual
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Matemáticas Avanzadas en SVG
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Topic Segmented Control */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
              {TOPICS.map((t) => {
                const active = topic === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => loadNewExercise(t.id, level)}
                    className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Level Segmented Control */}
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              {LEVELS.map((lv) => {
                const active = level === lv.id;
                return (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => loadNewExercise(topic, lv.id)}
                    className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lv.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Two-Zone iPad Sandbox Layout (60% Visual Stage / 40% Tactile Control Deck) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT ZONE (7 cols ~60%): Visual Stage & Pedagogical Step-by-Step Guide */}
        <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="font-semibold text-sky-700">{exercise.contextTag}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">Nivel {exercise.level}</span>
              {!embeddedExercise && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {currentStat.correct} aciertos en este tema
                  </span>
                </>
              )}
            </div>

            {status === 'idle' && (
              <button
                type="button"
                onClick={() => {
                  setShowGuidedSteps((prev) => !prev);
                  setStepIndex(0);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 whitespace-nowrap shrink-0"
              >
                <HelpCircle className="h-4 w-4 text-amber-600" />
                <span>{showGuidedSteps ? 'Ocultar pista' : 'Ver guía visual'}</span>
              </button>
            )}
          </div>

          <h2 className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl">
            {exercise.prompt}
          </h2>

          {/* Dynamic Interactive SVG Stage */}
          {renderVisual()}

          {/* Pedagogical Step-by-Step Feedback Panel (Always shown on Error or Hint) */}
          {(showGuidedSteps || status === 'wrong') && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {status === 'wrong' ? (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  ) : (
                    <HelpCircle className="h-5 w-5 shrink-0 text-amber-700" />
                  )}
                  <span className="text-sm font-bold text-slate-900">
                    {status === 'wrong'
                      ? 'Revisemos juntas paso a paso'
                      : 'Guía visual interactiva'}
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                  Paso {stepIndex + 1} de {exercise.guidedSteps.length}
                </span>
              </div>

              <div className="mt-3 space-y-1.5">
                <p className="text-sm font-bold text-slate-900">
                  {exercise.guidedSteps[stepIndex]?.title}
                </p>
                <p className="text-sm leading-relaxed text-slate-700">
                  {exercise.guidedSteps[stepIndex]?.detail}
                </p>
                {exercise.guidedSteps[stepIndex]?.formula && (
                  <div className="mt-2 inline-block rounded-lg border border-amber-200 bg-white px-3 py-1.5 font-mono text-sm font-bold text-slate-900">
                    {exercise.guidedSteps[stepIndex].formula}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Anterior</span>
                  </button>
                  <button
                    type="button"
                    disabled={stepIndex >= exercise.guidedSteps.length - 1}
                    onClick={() =>
                      setStepIndex((i) => Math.min(exercise.guidedSteps.length - 1, i + 1))
                    }
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-amber-600 px-3.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40"
                  >
                    <span>Siguiente paso</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {status === 'wrong' && !embeddedExercise && (
                  <button
                    type="button"
                    onClick={() => loadNewExercise(topic, level)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Intentar otro similar</span>
                  </button>
                )}

                {status === 'wrong' && embeddedExercise && onEmbeddedComplete && (
                  <button
                    type="button"
                    onClick={() => onEmbeddedComplete(false)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <span>Continuar reto</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Success Banner */}
          {status === 'correct' && (
            <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">¡Correcto, Antea!</p>
                  <p className="mt-0.5 text-sm text-emerald-900">{exercise.celebrationNote}</p>
                </div>
              </div>
              {embeddedExercise && onEmbeddedComplete ? (
                <button
                  type="button"
                  onClick={() => onEmbeddedComplete(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
                >
                  <span>Siguiente</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => loadNewExercise(topic, level)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
                >
                  <span>Nuevo ejercicio</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </section>

        {/* RIGHT ZONE (5 cols ~40%): Tactile Numeric Keypad or Multiple-Choice Deck */}
        <aside className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              {exercise.inputMode === 'multiple-choice'
                ? 'Elige la respuesta correcta'
                : 'Ingresa tu resultado'}
            </h3>
            {!embeddedExercise && (
              <button
                type="button"
                onClick={() => loadNewExercise(topic, level)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Cambiar</span>
              </button>
            )}
          </div>

          {exercise.inputMode === 'multiple-choice' ? (
            <div className="flex flex-col gap-3">
              {(exercise.options || []).map((opt, idx) => {
                const isSelected = selectedChoice === idx;
                const isRightOption = status !== 'idle' && idx === exercise.correctOptionIndex;
                const isWrongSelected = status === 'wrong' && isSelected && !isRightOption;

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={status === 'correct'}
                    onClick={() => setSelectedChoice(idx)}
                    className={`flex min-h-[56px] w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left font-mono text-base font-bold transition-all ${
                      isRightOption
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : isWrongSelected
                        ? 'border-rose-500 bg-rose-50 text-rose-950'
                        : isSelected
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt}</span>
                    <span className="text-xs font-sans font-semibold text-slate-400">
                      Opción {String.fromCharCode(65 + idx)}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                disabled={selectedChoice === null || status === 'correct'}
                onClick={evaluateAnswer}
                className="mt-2 min-h-[52px] w-full rounded-xl bg-sky-600 px-5 py-3 text-base font-semibold text-white transition-all hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              >
                Comprobar respuesta
              </button>
            </div>
          ) : (
            <TactileKeypad
              mode={exercise.inputMode}
              value={answer}
              activeSlot={activeSlot}
              onActiveSlotChange={setActiveSlot}
              onChange={(next) => {
                setAnswer(next);
                if (status === 'wrong') {
                  setStatus('idle');
                }
              }}
              onSubmit={evaluateAnswer}
              disabled={status === 'correct'}
            />
          )}
        </aside>
      </div>
    </div>
  );
};

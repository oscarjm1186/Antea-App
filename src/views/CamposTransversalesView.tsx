import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HeartHandshake,
  Landmark,
  Lock,
  Trash2,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '../store/progressStore';
import {
  AnteaProgressState,
  CampoFormativoId,
  CurricularCategory,
  DifficultyLevel,
} from '../types';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { CurricularQuestionPlayer, getQuestionsByCategory } from './GeographyView';

type CamposTab =
  | 'lenguajes'
  | 'ciencias'
  | 'historia-civica'
  | 'humano-comunitario'
  | 'logros';

interface CamposTransversalesViewProps {
  initialTab?: CamposTab;
  progress: AnteaProgressState;
  onRecord: (params: {
    campo: CampoFormativoId;
    label: string;
    correct: boolean;
    level: DifficultyLevel;
    isGeography?: boolean;
  }) => void;
  onResetProgress: () => void;
}

const TABS: {
  id: CamposTab;
  label: string;
  campoLabel: string;
  accentClass: string;
}[] = [
  {
    id: 'lenguajes',
    label: 'Lenguajes',
    campoLabel: 'Español · Lenguas indígenas · Artes · Inglés',
    accentClass: 'text-amber-700',
  },
  {
    id: 'humano-comunitario',
    label: 'Vida y Comunidad',
    campoLabel: 'De lo humano y lo comunitario',
    accentClass: 'text-rose-700',
  },
  {
    id: 'ciencias',
    label: 'Ciencias',
    campoLabel: 'Saberes y pensamiento científico',
    accentClass: 'text-sky-700',
  },
  {
    id: 'historia-civica',
    label: 'Historia y Civismo',
    campoLabel: 'Ética, naturaleza y sociedades',
    accentClass: 'text-emerald-700',
  },
  {
    id: 'logros',
    label: 'Insignias e Historial',
    campoLabel: 'Progreso guardado en este dispositivo',
    accentClass: 'text-slate-700',
  },
];

export const CamposTransversalesView: React.FC<CamposTransversalesViewProps> = ({
  initialTab = 'lenguajes',
  progress,
  onRecord,
  onResetProgress,
}) => {
  const [activeTab, setActiveTab] = useState<CamposTab>(initialTab);
  const [qIndex, setQIndex] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  React.useEffect(() => {
    setActiveTab(initialTab);
    setQIndex(0);
  }, [initialTab]);

  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  const questions = useMemo(() => {
    if (activeTab === 'logros') return [];
    return getQuestionsByCategory(activeTab as CurricularCategory);
  }, [activeTab]);

  const currentQuestion = questions.length > 0 ? questions[qIndex % questions.length] : null;
  const unlockedCount = Object.keys(progress.unlockedBadges).length;

  const getTabIcon = (id: CamposTab) => {
    switch (id) {
      case 'lenguajes':
        return <BookOpen className="h-4 w-4 text-amber-600" />;
      case 'humano-comunitario':
        return <HeartHandshake className="h-4 w-4 text-rose-600" />;
      case 'ciencias':
        return <FlaskConical className="h-4 w-4 text-sky-600" />;
      case 'historia-civica':
        return <Landmark className="h-4 w-4 text-emerald-600" />;
      case 'logros':
        return <Award className="h-4 w-4 text-amber-600" />;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className={`text-xs font-semibold ${activeTabMeta.accentClass}`}>
            {activeTabMeta.campoLabel}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeTab === 'logros'
              ? 'Insignias e Historial de Antea'
              : `Campos Formativos · ${activeTabMeta.label}`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setQIndex(0);
              }}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab !== 'logros' && currentQuestion ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <div className="flex items-center gap-2">
              {getTabIcon(activeTab)}
              <span>
                Reactivo {(qIndex % questions.length) + 1} de {questions.length}
              </span>
            </div>
            <span>Nueva Escuela Mexicana · 4º Primaria</span>
          </div>

          <CurricularQuestionPlayer
            question={currentQuestion}
            onAnswered={(correct) =>
              onRecord({
                campo: currentQuestion.campo,
                label: `${activeTabMeta.label} (${currentQuestion.level})`,
                correct,
                level: currentQuestion.level,
                isGeography: false,
              })
            }
            onNext={() => setQIndex((i) => i + 1)}
          />
        </div>
      ) : (
        /* LOGROS E HISTORIAL */
        <div className="flex flex-col gap-8">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Estrellas acumuladas</p>
              <p className="mt-1 font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {progress.stars}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Racha diaria</p>
              <p className="mt-1 font-mono text-3xl font-bold text-sky-700 tabular-nums">
                {progress.streakDays} {progress.streakDays === 1 ? 'día' : 'días'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Insignias ganadas</p>
              <p className="mt-1 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                {unlockedCount}/{BADGE_DEFINITIONS.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Retos del Día</p>
              <p className="mt-1 font-mono text-3xl font-bold text-amber-700 tabular-nums">
                {progress.completedDailyDates.length}
              </p>
            </div>
          </div>

          {/* Badges Grid */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Colección de Insignias
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Se desbloquean al practicar cada campo
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlockedDate = progress.unlockedBadges[badge.id];
                const isUnlocked = Boolean(unlockedDate);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-4 rounded-2xl border p-4 transition-colors ${
                      isUnlocked
                        ? 'border-emerald-200 bg-white'
                        : 'border-slate-200 bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        isUnlocked
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200/80 text-slate-400'
                      }`}
                    >
                      {isUnlocked ? (
                        <Award className="h-6 w-6" />
                      ) : (
                        <Lock className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-bold text-slate-900">
                        {badge.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {badge.description}
                      </p>
                      <p className="mt-2 font-mono text-[11px] font-semibold text-slate-500">
                        {isUnlocked ? `Obtenida · ${unlockedDate}` : `Meta · ${badge.targetText}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent History & iPad App Install / Data Section */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Historial reciente
              </h2>
              {progress.recentHistory.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  Aún no hay ejercicios registrados. Completa tu primer reto para ver tu avance aquí.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {progress.recentHistory.slice(0, 10).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            item.correct ? 'text-emerald-600' : 'text-amber-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800">{item.label}</p>
                          <p className="text-xs text-slate-400">
                            {item.date} · {item.correct ? 'Correcto' : 'Repaso guiado'}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-sky-700 tabular-nums">
                        +{item.starsEarned} ★
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 sm:p-6">
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  iPad y almacenamiento local
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Todo el progreso de Antea se guarda directamente en este dispositivo sin cuentas ni contraseñas. Puedes instalar Taller Antea en la pantalla de inicio del iPad para usarla sin conexión.
                </p>
                <div className="pt-1">
                  <PWAInstallButton variant="card" />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Reiniciar progreso guardado</span>
                  </button>
                ) : (
                  <div className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                    <p className="text-xs font-semibold text-rose-900">
                      ¿Seguro que deseas borrar estrellas, racha e insignias de este dispositivo?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetProgress();
                          setConfirmReset(false);
                        }}
                        className="min-h-[44px] rounded-lg bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Sí, reiniciar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

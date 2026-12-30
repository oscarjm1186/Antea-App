import React, { useState } from 'react';
import { Award, BookOpen, Calculator, Compass, Home, X } from 'lucide-react';
import { OfflineIndicator } from './components/PWAInstallButton';
import {
  clearProgress,
  completeDailyChallenge,
  loadProgress,
  recordActivity,
} from './store/progressStore';
import {
  AnteaProgressState,
  AppSection,
  BadgeDef,
  CampoFormativoId,
  DifficultyLevel,
  MathTopic,
} from './types';
import { CamposTransversalesView } from './views/CamposTransversalesView';
import { DailyChallengeView } from './views/DailyChallengeView';
import { GeographyView } from './views/GeographyView';
import { HomeView } from './views/HomeView';
import { MathLabView } from './views/MathLabView';

type CamposTab =
  | 'lenguajes'
  | 'ciencias'
  | 'historia-civica'
  | 'humano-comunitario'
  | 'logros';

export default function App() {
  const [section, setSection] = useState<AppSection>('inicio');
  const [mathInitialTopic, setMathInitialTopic] = useState<MathTopic>('algebra');
  const [camposTab, setCamposTab] = useState<CamposTab>('lenguajes');
  const [progress, setProgress] = useState<AnteaProgressState>(() => loadProgress());
  const [badgeToast, setBadgeToast] = useState<BadgeDef | null>(null);

  const showBadgesIfAny = (newlyUnlocked: BadgeDef[]) => {
    if (newlyUnlocked.length > 0) {
      setBadgeToast(newlyUnlocked[0]);
      window.setTimeout(() => {
        setBadgeToast((prev) => (prev?.id === newlyUnlocked[0].id ? null : prev));
      }, 5000);
    }
  };

  const handleMathResult = (params: {
    topic: MathTopic;
    level: DifficultyLevel;
    label: string;
    correct: boolean;
  }) => {
    const { nextState, newlyUnlocked } = recordActivity(progress, {
      campo: 'saberes',
      label: params.label,
      correct: params.correct,
      mathTopic: params.topic,
      level: params.level,
    });
    setProgress(nextState);
    showBadgesIfAny(newlyUnlocked);
  };

  const handleCurricularRecord = (params: {
    campo: CampoFormativoId;
    label: string;
    correct: boolean;
    level: DifficultyLevel;
    isGeography?: boolean;
  }) => {
    const { nextState, newlyUnlocked } = recordActivity(progress, params);
    setProgress(nextState);
    showBadgesIfAny(newlyUnlocked);
  };

  const handleFinishDaily = (score: number, total: number) => {
    const { nextState, newlyUnlocked } = completeDailyChallenge(progress, score, total);
    setProgress(nextState);
    showBadgesIfAny(newlyUnlocked);
  };

  const navigateTo = (next: AppSection) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks: { id: AppSection; label: string }[] = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'matematicas', label: 'Matemáticas' },
    { id: 'geografia', label: 'Geografía' },
    { id: 'campos', label: 'Campos' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('inicio')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors"
          >
            Taller Antea
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600"
          >
            {navLinks.map((link) => {
              const active = section === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-sky-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-3 h-0.5 rounded-full bg-sky-600" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('reto')}
              className="min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              Reto del Día
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 md:pb-12">
        {section === 'inicio' && (
          <HomeView
            progress={progress}
            onStartDaily={() => navigateTo('reto')}
            onOpenMath={(topic) => {
              if (topic) setMathInitialTopic(topic);
              navigateTo('matematicas');
            }}
            onOpenGeography={() => navigateTo('geografia')}
            onOpenCampos={(tab) => {
              setCamposTab(tab);
              navigateTo('campos');
            }}
          />
        )}

        {section === 'matematicas' && (
          <MathLabView
            key={mathInitialTopic}
            initialTopic={mathInitialTopic}
            progress={progress}
            onResult={handleMathResult}
          />
        )}

        {section === 'geografia' && (
          <GeographyView onRecord={handleCurricularRecord} />
        )}

        {section === 'campos' && (
          <CamposTransversalesView
            initialTab={camposTab}
            progress={progress}
            onRecord={handleCurricularRecord}
            onResetProgress={() => setProgress(clearProgress())}
          />
        )}

        {section === 'reto' && (
          <DailyChallengeView
            progress={progress}
            onRecordMath={handleMathResult}
            onRecordCurricular={handleCurricularRecord}
            onFinishDaily={handleFinishDaily}
            onBackHome={() => navigateTo('inicio')}
          />
        )}
      </main>

      {/* Quiet Footer (Desktop/Tablet) */}
      <footer className="hidden border-t border-slate-200 bg-white md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>Taller Antea · 4º Primaria CDMX · Nueva Escuela Mexicana</span>
          <button
            type="button"
            onClick={() => {
              setCamposTab('logros');
              navigateTo('campos');
            }}
            className="font-semibold text-slate-600 hover:text-slate-900"
          >
            Insignias e Historial
          </button>
        </div>
      </footer>

      {/* Portrait Mobile / Compact iPad Bottom Thumb Navigation */}
      <nav
        aria-label="Navegación táctil inferior"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {(
            [
              { id: 'inicio', label: 'Inicio', icon: Home },
              { id: 'matematicas', label: 'Matemáticas', icon: Calculator },
              { id: 'geografia', label: 'Geografía', icon: Compass },
              { id: 'campos', label: 'Campos', icon: BookOpen },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-sky-700' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Badge Unlocked Celebration Toast */}
      {badgeToast && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-lg md:bottom-6"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Award className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-emerald-700">¡Nueva insignia ganada!</p>
            <p className="font-display text-sm font-bold text-slate-900">{badgeToast.title}</p>
            <p className="mt-0.5 text-xs text-slate-600">{badgeToast.description}</p>
          </div>
          <button
            type="button"
            onClick={() => setBadgeToast(null)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar aviso de insignia"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}

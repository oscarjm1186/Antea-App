import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  HeartHandshake,
} from 'lucide-react';
import { BADGE_DEFINITIONS, getTodayDateString } from '../store/progressStore';
import { AnteaProgressState, MathTopic } from '../types';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface HomeViewProps {
  progress: AnteaProgressState;
  onStartDaily: () => void;
  onOpenMath: (topic?: MathTopic) => void;
  onOpenGeography: () => void;
  onOpenCampos: (tab: 'lenguajes' | 'ciencias' | 'historia-civica' | 'humano-comunitario' | 'logros') => void;
}

const HERO_IMG = '/src/assets/images/hero_taller_antea_1798599430794.jpg';
const GEO_IMG = '/src/assets/images/emblem_mexico_geo_1798599431925.jpg';

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onStartDaily,
  onOpenMath,
  onOpenGeography,
  onOpenCampos,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [geoImgFailed, setGeoImgFailed] = useState(false);

  const today = getTodayDateString();
  const dailyDoneToday = progress.completedDailyDates.includes(today);
  const unlockedBadgesCount = Object.keys(progress.unlockedBadges).length;

  return (
    <div className="flex flex-col gap-10">
      {/* Studio Greeting & Quick Metrics Strip */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            4º Grado de Primaria · Ciudad de México · Nueva Escuela Mexicana
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            ¡Hola, Antea! Lista para tu taller visual
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-600">
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              {progress.stars} estrellas
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-bold text-sky-700 tabular-nums">
              Racha de {progress.streakDays} {progress.streakDays === 1 ? 'día' : 'días'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-bold text-emerald-700 tabular-nums">
              {unlockedBadgesCount}/{BADGE_DEFINITIONS.length} insignias
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={() => onOpenCampos('logros')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Award className="h-4 w-4 text-amber-600" />
            <span>Ver insignias</span>
          </button>
        </div>
      </section>

      {/* Primary Focal Anchor: Reto del Día (2-column balanced items-stretch showcase) */}
      <section className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
              <span>Misión transversal de hoy</span>
              <span aria-hidden="true">·</span>
              <span>6 estaciones · 4 Campos Formativos</span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Reto del Día: Matemáticas, Geografía, Lenguajes y Comunidad
            </h2>

            <p className="text-base leading-relaxed text-slate-600">
              Resuelve la balanza algebraica, explora tiras de fracciones, ubica regiones de México y suma estrellas a tu racha diaria en menos de 10 minutos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onStartDaily}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl bg-sky-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <span>{dailyDoneToday ? 'Repetir Reto del Día' : 'Comenzar Reto del Día'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>

            {dailyDoneToday && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>Completado hoy</span>
              </span>
            )}
          </div>
        </div>

        <div className="relative min-h-[220px] bg-slate-100 lg:col-span-6">
          {!heroImgFailed ? (
            <img
              src={HERO_IMG}
              alt="Mesa de laboratorio visual con bloques de fracciones, balanza de latón, cubos geométricos y brújula"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-emerald-50 p-8 text-center">
              <Calculator className="h-12 w-12 text-sky-600" />
              <p className="mt-3 font-display text-lg font-bold text-slate-800">
                Laboratorio Visual Taller Antea
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Los 4 Campos Formativos de la Nueva Escuela Mexicana */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Los 4 Campos Formativos
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Elige un campo para practicar a tu ritmo con explicaciones visuales paso a paso.
            </p>
          </div>
        </div>

        {/* Priority 1 & Priority 2 Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* CAMPO 1: Saberes y pensamiento científico (Prioridad 1 — Matemáticas Avanzadas) */}
          <article className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-sky-700">
                  Campo 1 · Prioridad Principal
                </span>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {progress.campoStats.saberes.correct} aciertos
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                Saberes y pensamiento científico
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Matemáticas avanzadas visuales con balanza algebraica, tiras de fracciones, potencias en cuadrícula y cubos 3D, divisiones con residuo y ciencias naturales.
              </p>
            </div>

            {/* Direct Lab Launchers */}
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'algebra', title: 'Álgebra (Balanza)', desc: 'Caja □ y letra x' },
                  { id: 'fractions', title: 'Fracciones', desc: 'Tiras y recta' },
                  { id: 'exponents', title: 'Potencias', desc: 'Cuadrados y cubos' },
                  { id: 'division', title: 'Divisiones', desc: 'Reparto y residuo' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenMath(item.id)}
                  className="flex min-h-[60px] flex-col items-start justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/60"
                >
                  <span className="text-sm font-bold text-slate-900">{item.title}</span>
                  <span className="text-xs text-slate-500">
                    {item.desc} · Nivel {progress.mathStats[item.id].currentLevel}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onOpenMath('algebra')}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-sky-700 hover:text-sky-800"
              >
                <span>Abrir Laboratorio de Matemáticas</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenCampos('ciencias')}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <span>Practicar Ciencias</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>

          {/* CAMPO 2: Ética, naturaleza y sociedades (Prioridad 2 — Geografía) */}
          <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
            <div className="relative h-44 bg-slate-100">
              {!geoImgFailed ? (
                <img
                  src={GEO_IMG}
                  alt="Diorama ilustrado del relieve y ecosistemas de México: volcán nevado, selva, desierto y costa"
                  referrerPolicy="no-referrer"
                  onError={() => setGeoImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-emerald-50">
                  <Compass className="h-10 w-10 text-emerald-600" />
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-700">
                    Campo 2 · Geografía e Historia
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {progress.campoStats.etica.correct} aciertos
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Ética, naturaleza y sociedades
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Mini-juegos interactivos sobre estados y capitales de México, volcanes, regiones naturales, continentes, historia mesoamericana y civismo.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onOpenGeography}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <span>Explorar Geografía</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCampos('historia-civica')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <span>Historia y Civismo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        </div>

        {/* Campo 3 & Campo 4 Row */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* CAMPO 3: Lenguajes */}
          <article className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-700">
                  Campo 3 · Comunicación y Cultura
                </span>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {progress.campoStats.lenguajes.correct} aciertos
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-amber-600" />
                <h3 className="font-display text-xl font-bold text-slate-900">Lenguajes</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                Español, acentuación y figuras literarias, palabras mexicanas del náhuatl y maya, muralismo mexicano e inglés básico.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCampos('lenguajes')}
              className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-bold text-amber-700 hover:text-amber-800"
            >
              <span>Entrar a Lenguajes</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </article>

          {/* CAMPO 4: De lo humano y lo comunitario */}
          <article className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-rose-700">
                  Campo 4 · Bienestar y Convivencia
                </span>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {progress.campoStats.humano.correct} aciertos
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <HeartHandshake className="h-5 w-5 text-rose-600" />
                <h3 className="font-display text-xl font-bold text-slate-900">
                  De lo humano y lo comunitario
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                Educación socioemocional, escucha activa, Plato del Bien Comer, hábitos saludables y participación en tu comunidad de la CDMX.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCampos('humano-comunitario')}
              className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-bold text-rose-700 hover:text-rose-800"
            >
              <span>Entrar a Vida y Comunidad</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </article>
        </div>
      </section>
    </div>
  );
};

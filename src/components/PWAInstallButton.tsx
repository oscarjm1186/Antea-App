import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'card' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'compact'
            ? 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0'
            : 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-100 whitespace-nowrap shrink-0'
        }
      >
        <Download className="h-4 w-4 text-sky-600" />
        <span>{isIOS ? 'Instalar en iPad' : 'Instalar app'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-xl font-bold text-slate-900"
                >
                  Agregar Taller Antea al iPad
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Úsala a pantalla completa y sin conexión a internet desde la pantalla de inicio.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Cerrar instrucciones"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <Share className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                <span>
                  <strong className="text-slate-900">1. Toca Compartir</strong> en la barra superior de Safari en tu iPad (el ícono del cuadrado con la flecha hacia arriba).
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <PlusSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  <strong className="text-slate-900">2. Elige «Agregar a inicio»</strong> y luego toca <strong className="text-slate-900">Agregar</strong> arriba a la derecha.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[48px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 shadow-md md:bottom-5"
    >
      <WifiOff className="h-4 w-4 text-amber-700" />
      <span>Modo sin conexión — Taller Antea funciona normalmente con tu progreso guardado.</span>
    </div>
  );
};

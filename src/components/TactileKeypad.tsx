import React, { useEffect } from 'react';
import { Delete, RotateCcw } from 'lucide-react';
import { MathInputMode } from '../types';

export interface TactileAnswerValue {
  primary: string;
  secondary: string; // remainder or denominator
}

interface TactileKeypadProps {
  mode: Exclude<MathInputMode, 'multiple-choice'>;
  value: TactileAnswerValue;
  activeSlot: 'primary' | 'secondary';
  onActiveSlotChange: (slot: 'primary' | 'secondary') => void;
  onChange: (next: TactileAnswerValue) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export const TactileKeypad: React.FC<TactileKeypadProps> = ({
  mode,
  value,
  activeSlot,
  onActiveSlotChange,
  onChange,
  onSubmit,
  disabled = false,
}) => {
  const pushDigit = (digit: string) => {
    if (disabled) return;
    const current = value[activeSlot];
    if (current.length >= 4) return;
    const nextVal = current === '0' ? digit : current + digit;
    onChange({ ...value, [activeSlot]: nextVal });
  };

  const handleBackspace = () => {
    if (disabled) return;
    const current = value[activeSlot];
    onChange({ ...value, [activeSlot]: current.slice(0, -1) });
  };

  const handleClear = () => {
    if (disabled) return;
    onChange({ primary: '', secondary: '' });
    onActiveSlotChange('primary');
  };

  // Also support physical keyboards seamlessly on iPad/Desktop
  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      } else if ((e.key === 'Tab' || e.key === '/') && mode !== 'number') {
        e.preventDefault();
        onActiveSlotChange(activeSlot === 'primary' ? 'secondary' : 'primary');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const canSubmit =
    mode === 'number'
      ? value.primary.trim().length > 0
      : mode === 'fraction'
      ? value.primary.trim().length > 0 && value.secondary.trim().length > 0
      : value.primary.trim().length > 0 && value.secondary.trim().length > 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Structured Answer Display */}
      {mode === 'number' && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-sky-600 bg-sky-50/40 px-4 py-3">
          <span className="text-xs font-semibold text-slate-600">Tu respuesta</span>
          <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value.primary || '—'}
          </span>
        </div>
      )}

      {mode === 'quotient-remainder' && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onActiveSlotChange('primary')}
            className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl border-2 px-4 py-2 text-left transition-colors ${
              activeSlot === 'primary'
                ? 'border-sky-600 bg-sky-50/50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <span className="text-xs font-semibold text-slate-500">Cociente (cada grupo)</span>
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {value.primary || '—'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onActiveSlotChange('secondary')}
            className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl border-2 px-4 py-2 text-left transition-colors ${
              activeSlot === 'secondary'
                ? 'border-amber-500 bg-amber-50/50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <span className="text-xs font-semibold text-slate-500">Residuo (sobran)</span>
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {value.secondary || '—'}
            </span>
          </button>
        </div>
      )}

      {mode === 'fraction' && (
        <div className="flex items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 py-3 px-4">
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => onActiveSlotChange('primary')}
              className={`min-h-[48px] min-w-[104px] rounded-xl border-2 px-4 py-1.5 text-center transition-colors ${
                activeSlot === 'primary'
                  ? 'border-sky-600 bg-white shadow-xs'
                  : 'border-slate-200 bg-white/80 hover:border-slate-300'
              }`}
            >
              <span className="block text-[11px] font-medium text-slate-500">Numerador</span>
              <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {value.primary || '?'}
              </span>
            </button>
            <div className="h-1 w-24 rounded-full bg-slate-800" />
            <button
              type="button"
              onClick={() => onActiveSlotChange('secondary')}
              className={`min-h-[48px] min-w-[104px] rounded-xl border-2 px-4 py-1.5 text-center transition-colors ${
                activeSlot === 'secondary'
                  ? 'border-sky-600 bg-white shadow-xs'
                  : 'border-slate-200 bg-white/80 hover:border-slate-300'
              }`}
            >
              <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {value.secondary || '?'}
              </span>
              <span className="block text-[11px] font-medium text-slate-500">Denominador</span>
            </button>
          </div>
          <p className="max-w-[140px] text-xs leading-relaxed text-slate-500">
            Toca el numerador o el denominador para escribir cada parte.
          </p>
        </div>
      )}

      {/* iPad Tactile Numeric Pad */}
      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={disabled}
            onClick={() => pushDigit(digit)}
            className="min-h-[52px] rounded-xl border border-slate-200 bg-white font-mono text-xl font-bold text-slate-900 shadow-2xs transition-transform active:scale-95 hover:bg-slate-50 disabled:opacity-40"
          >
            {digit}
          </button>
        ))}

        <button
          type="button"
          disabled={disabled}
          onClick={handleClear}
          className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 transition-transform active:scale-95 hover:bg-slate-100 disabled:opacity-40"
          aria-label="Limpiar respuesta"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Borrar</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => pushDigit('0')}
          className="min-h-[52px] rounded-xl border border-slate-200 bg-white font-mono text-xl font-bold text-slate-900 shadow-2xs transition-transform active:scale-95 hover:bg-slate-50 disabled:opacity-40"
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={handleBackspace}
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-transform active:scale-95 hover:bg-slate-100 disabled:opacity-40"
          aria-label="Borrar último dígito"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Check CTA */}
      <button
        type="button"
        disabled={disabled || !canSubmit}
        onClick={onSubmit}
        className="min-h-[52px] w-full rounded-xl bg-sky-600 px-5 py-3 text-base font-semibold text-white transition-all active:scale-[0.99] hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
      >
        Comprobar respuesta
      </button>
    </div>
  );
};

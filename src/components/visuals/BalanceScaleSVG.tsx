import React, { useState } from 'react';
import { AlgebraVisualData } from '../../types';

interface BalanceScaleSVGProps {
  data: AlgebraVisualData;
  visualStage: number; // 0: original, 1: golden rule add/sub, 2: divide groups, 3: solved
  isSolved: boolean;
  userGuess?: number | null;
}

export const BalanceScaleSVG: React.FC<BalanceScaleSVGProps> = ({
  data,
  visualStage,
  isSolved,
  userGuess,
}) => {
  const [previewRule, setPreviewRule] = useState(false);
  const activeStage = isSolved ? 3 : Math.max(visualStage, previewRule ? 1 : 0);

  // Calculate beam tilt angle based on userGuess when submitted wrong (and before step guide resets)
  let tiltAngle = 0;
  if (!isSolved && userGuess !== null && userGuess !== undefined && !Number.isNaN(userGuess) && visualStage === 0) {
    const leftVal = data.multiplier * userGuess + data.constant;
    const diff = leftVal - data.rightTotal;
    if (diff !== 0) {
      tiltAngle = Math.max(-10, Math.min(10, -diff * 2.2));
    }
  }

  const remainingRight =
    data.form === 'add' || data.form === 'two-step'
      ? data.rightTotal - data.constant
      : data.form === 'sub'
      ? data.rightTotal + Math.abs(data.constant)
      : data.rightTotal;

  const renderUnitDots = (
    count: number,
    startX: number,
    baseY: number,
    crossedCount: number,
    groupCount: number
  ) => {
    const items = [];
    const perRow = Math.min(6, Math.max(4, Math.ceil(Math.sqrt(count))));
    const size = count > 18 ? 14 : 18;
    const gap = 4;
    const totalW = Math.min(count, perRow) * (size + gap) - gap;
    const offsetX = startX - totalW / 2;

    for (let i = 0; i < count; i++) {
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      const x = offsetX + col * (size + gap);
      const y = baseY - (row + 1) * (size + gap);
      const isCrossed = i >= count - crossedCount;

      // Group tint when dividing equally (stage >= 2)
      const groupPalette = ['#0284C7', '#059669', '#D97706', '#7C3AED'];
      const groupSize = groupCount > 1 ? Math.ceil(count / groupCount) : count;
      const fillColor =
        isCrossed
          ? '#CBD5E1'
          : activeStage >= 2 && groupCount > 1
          ? groupPalette[Math.floor(i / groupSize) % groupPalette.length]
          : '#F59E0B';

      items.push(
        <g key={i} className="transition-opacity duration-200" opacity={isCrossed ? 0.38 : 1}>
          <rect
            x={x}
            y={y}
            width={size}
            height={size}
            rx={4}
            fill={fillColor}
            stroke="#FFFFFF"
            strokeWidth={1.5}
          />
          <text
            x={x + size / 2}
            y={y + size / 2 + 3.5}
            textAnchor="middle"
            fontSize={size > 15 ? 10 : 8}
            fontWeight={700}
            fill="#FFFFFF"
            fontFamily="IBM Plex Mono, monospace"
          >
            1
          </text>
          {isCrossed && (
            <line
              x1={x + 2}
              y1={y + size - 2}
              x2={x + size - 2}
              y2={y + 2}
              stroke="#E11D48"
              strokeWidth={2}
            />
          )}
        </g>
      );
    }
    return items;
  };

  const showCrossed = activeStage >= 1 && (data.form === 'add' || data.form === 'two-step');
  const showAddedSub = activeStage >= 1 && data.form === 'sub';
  const crossedUnits = showCrossed ? data.constant : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-medium text-slate-600">
          Ecuación en equilibrio:{' '}
          <span className="font-mono text-base font-bold text-slate-900">
            {data.equationText}
          </span>
        </div>
        {!isSolved && (
          <button
            type="button"
            onClick={() => setPreviewRule((prev) => !prev)}
            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              previewRule
                ? 'border-sky-600 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {previewRule ? 'Ver balanza original' : 'Probar Regla de Oro'}
          </button>
        )}
      </div>

      <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
        <svg
          viewBox="0 0 560 280"
          className="h-auto w-full max-h-[270px]"
          role="img"
          aria-label={`Balanza en equilibrio representando ${data.equationText}`}
        >
          {/* Status Indicator Text */}
          <text
            x="280"
            y="24"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill={tiltAngle === 0 ? '#059669' : '#E11D48'}
            fontFamily="DM Sans, sans-serif"
          >
            {tiltAngle === 0
              ? activeStage >= 3
                ? `¡Equilibrio resuelto! ${data.symbol} = ${data.unknownValue}`
                : 'Equilibrio perfecto (=)'
              : tiltAngle < 0
              ? 'El lado izquierdo pesa más — prueba un número más pequeño'
              : 'El lado derecho pesa más — prueba un número más grande'}
          </text>

          {/* Golden Rule Action Banner */}
          {activeStage >= 1 && (
            <g>
              <rect
                x="110"
                y="34"
                width="340"
                height="26"
                rx="8"
                fill="#EFF6FF"
                stroke="#BFDBFE"
              />
              <text
                x="280"
                y="51"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#0369A1"
                fontFamily="DM Sans, sans-serif"
              >
                {data.form === 'add' || data.form === 'two-step'
                  ? activeStage >= 2 && data.multiplier > 1
                    ? `Quitamos ${data.constant} y dividimos entre ${data.multiplier} en ambos lados`
                    : `Regla de oro: quitamos ${data.constant} en ambos platillos`
                  : data.form === 'sub'
                  ? `Regla de oro: agregamos +${Math.abs(data.constant)} en ambos platillos`
                  : `Regla de oro: dividimos ambos platillos en ${data.multiplier} grupos iguales`}
              </text>
            </g>
          )}

          {/* Stand Base & Pillar */}
          <rect x="268" y="105" width="24" height="145" rx="8" fill="#334155" />
          <path d="M210 250 L350 250 L338 232 L222 232 Z" fill="#1E293B" />
          <rect x="195" y="248" width="170" height="12" rx="6" fill="#0F172A" />

          {/* Tilting Beam Assembly */}
          <g
            style={{
              transformOrigin: '280px 108px',
              transform: `rotate(${tiltAngle}deg)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Beam bar */}
            <rect x="96" y="102" width="368" height="12" rx="6" fill="#0284C7" />
            {/* Left & Right Pan Hangers */}
            <line x1="138" y1="114" x2="106" y2="188" stroke="#64748B" strokeWidth="2.5" />
            <line x1="138" y1="114" x2="170" y2="188" stroke="#64748B" strokeWidth="2.5" />
            <line x1="422" y1="114" x2="390" y2="188" stroke="#64748B" strokeWidth="2.5" />
            <line x1="422" y1="114" x2="454" y2="188" stroke="#64748B" strokeWidth="2.5" />

            {/* Left Pan */}
            <path d="M62 188 L214 188 L200 202 L76 202 Z" fill="#475569" />
            {/* Right Pan */}
            <path d="M346 188 L498 188 L484 202 L360 202 Z" fill="#475569" />

            {/* LEFT PAN CONTENTS: Mystery box(es) + constant */}
            <g>
              {Array.from({ length: data.multiplier }).map((_, idx) => {
                const boxW = data.multiplier > 2 ? 32 : 40;
                const gap = 6;
                const totalBoxesW = data.multiplier * boxW + (data.multiplier - 1) * gap;
                const hasConst = data.constant > 0;
                const baseLeftX = hasConst ? 105 : 138;
                const x = baseLeftX - totalBoxesW / 2 + idx * (boxW + gap);
                const y = 186 - boxW;

                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={y}
                      width={boxW}
                      height={boxW}
                      rx={8}
                      fill={activeStage >= 3 ? '#059669' : '#0284C7'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={x + boxW / 2}
                      y={y + boxW / 2 + 6}
                      textAnchor="middle"
                      fontSize={boxW > 34 ? '18' : '15'}
                      fontWeight="700"
                      fill="#FFFFFF"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {activeStage >= 3 ? data.unknownValue : data.symbol}
                    </text>
                  </g>
                );
              })}

              {/* Positive constant units on Left Pan */}
              {data.constant > 0 &&
                renderUnitDots(data.constant, 178, 186, crossedUnits, 1)}

              {/* Negative constant indicator on Left Pan (sub form) */}
              {data.constant < 0 && (
                <g>
                  <rect
                    x="164"
                    y="152"
                    width="42"
                    height="32"
                    rx="7"
                    fill={showAddedSub ? '#DCFCE7' : '#FFF1F2'}
                    stroke={showAddedSub ? '#059669' : '#E11D48'}
                    strokeDasharray={showAddedSub ? 'none' : '4 3'}
                    strokeWidth="2"
                  />
                  <text
                    x="185"
                    y="173"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={showAddedSub ? '#059669' : '#E11D48'}
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {showAddedSub ? `+${Math.abs(data.constant)}` : `${data.constant}`}
                  </text>
                </g>
              )}
            </g>

            {/* RIGHT PAN CONTENTS */}
            <g>
              {data.form === 'sub' && showAddedSub ? (
                renderUnitDots(remainingRight, 422, 186, 0, 1)
              ) : data.rightTotal <= 24 ? (
                renderUnitDots(
                  data.rightTotal,
                  422,
                  186,
                  crossedUnits,
                  data.multiplier
                )
              ) : (
                // Clean grouped weight block for larger totals
                <g>
                  <rect
                    x="378"
                    y="140"
                    width="88"
                    height="46"
                    rx="10"
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x="422"
                    y="169"
                    textAnchor="middle"
                    fontSize="20"
                    fontWeight="700"
                    fill="#FFFFFF"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {activeStage >= 1 ? remainingRight : data.rightTotal}
                  </text>
                </g>
              )}
            </g>

            {/* Pan Labels */}
            <text
              x="138"
              y="222"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#334155"
              fontFamily="IBM Plex Mono, monospace"
            >
              {activeStage >= 3
                ? `${data.multiplier > 1 ? `${data.multiplier}×` : ''}${data.unknownValue}`
                : data.equationText.split('=')[0].trim()}
            </text>
            <text
              x="422"
              y="222"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#334155"
              fontFamily="IBM Plex Mono, monospace"
            >
              {activeStage >= 1 && data.form !== 'mul'
                ? `${remainingRight}`
                : `${data.rightTotal}`}
            </text>
          </g>

          {/* Fulcrum Center Circle */}
          <circle cx="280" cy="108" r="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <text
            x="280"
            y="113"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#0F172A"
            fontFamily="IBM Plex Mono, monospace"
          >
            =
          </text>
        </svg>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { FractionsVisualData } from '../../types';

interface FractionStripsSVGProps {
  data: FractionsVisualData;
  visualStage: number;
  isSolved: boolean;
}

export const FractionStripsSVG: React.FC<FractionStripsSVGProps> = ({
  data,
  visualStage,
  isSolved,
}) => {
  const [interactiveToggle, setInteractiveToggle] = useState(false);
  const [divideCount, setDivideCount] = useState(1);

  const activeStage = isSolved ? 3 : visualStage;
  const barX = 76;
  const barW = 430;

  // Render a horizontal fraction bar with optional subdivision overlay
  const renderStrip = (
    y: number,
    num: number,
    den: number,
    fillColor: string,
    label: string,
    subdivDen?: number,
    secondNum?: number,
    secondColor?: string,
    crossedTail?: number
  ) => {
    const h = 34;
    const segW = barW / den;
    return (
      <g>
        <text
          x="14"
          y={y + 22}
          fontSize="13"
          fontWeight="700"
          fill="#334155"
          fontFamily="IBM Plex Mono, monospace"
        >
          {label}
        </text>
        {/* Background container */}
        <rect
          x={barX}
          y={y}
          width={barW}
          height={h}
          rx={7}
          fill="#F1F5F9"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />

        {/* Primary filled segments */}
        {Array.from({ length: den }).map((_, i) => {
          const sx = barX + i * segW;
          let fill = 'transparent';
          let isCrossed = false;
          if (i < num) {
            fill = fillColor;
            if (crossedTail && i >= num - crossedTail) {
              isCrossed = true;
            }
          } else if (secondNum && i < num + secondNum) {
            fill = secondColor || '#059669';
          }

          return (
            <g key={i}>
              <rect
                x={sx + 0.75}
                y={y + 0.75}
                width={Math.max(1, segW - 1.5)}
                height={h - 1.5}
                rx={i === 0 || i === den - 1 ? 5 : 1}
                fill={fill}
                fillOpacity={isCrossed ? 0.3 : 0.92}
              />
              {i > 0 && (
                <line
                  x1={sx}
                  y1={y}
                  x2={sx}
                  y2={y + h}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              )}
              {isCrossed && (
                <line
                  x1={sx + 4}
                  y1={y + h - 4}
                  x2={sx + segW - 4}
                  y2={y + 4}
                  stroke="#E11D48"
                  strokeWidth="2.5"
                />
              )}
              {den <= 10 && (
                <text
                  x={sx + segW / 2}
                  y={y + 21}
                  textAnchor="middle"
                  fontSize={den >= 8 ? '10' : '11'}
                  fontWeight="600"
                  fill={fill === 'transparent' || isCrossed ? '#64748B' : '#FFFFFF'}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  1/{den}
                </text>
              )}
            </g>
          );
        })}

        {/* Dashed common-denominator subdivision lines */}
        {subdivDen && subdivDen > den && (
          <g>
            {Array.from({ length: subdivDen - 1 }).map((_, idx) => {
              const x = barX + ((idx + 1) * barW) / subdivDen;
              return (
                <line
                  key={idx}
                  x1={x}
                  y1={y - 2}
                  x2={x}
                  y2={y + h + 2}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              );
            })}
          </g>
        )}
      </g>
    );
  };

  // Number line 0 to 1
  const renderNumberLine = (
    y: number,
    ticksDen: number,
    markers: { frac: number; label: string; color: string }[]
  ) => (
    <g>
      <text
        x="14"
        y={y + 5}
        fontSize="12"
        fontWeight="600"
        fill="#475569"
        fontFamily="DM Sans, sans-serif"
      >
        Recta
      </text>
      <line x1={barX} y1={y} x2={barX + barW} y2={y} stroke="#334155" strokeWidth="2.5" />
      {Array.from({ length: ticksDen + 1 }).map((_, i) => {
        const tx = barX + (i * barW) / ticksDen;
        const isEnd = i === 0 || i === ticksDen;
        return (
          <g key={i}>
            <line
              x1={tx}
              y1={y - (isEnd ? 8 : 5)}
              x2={tx}
              y2={y + (isEnd ? 8 : 5)}
              stroke="#334155"
              strokeWidth={isEnd ? 2.5 : 1.5}
            />
            {isEnd && (
              <text
                x={tx}
                y={y + 22}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#0F172A"
                fontFamily="IBM Plex Mono, monospace"
              >
                {i === 0 ? '0' : '1'}
              </text>
            )}
          </g>
        );
      })}
      {markers.map((m, idx) => {
        const mx = barX + Math.min(1, Math.max(0, m.frac)) * barW;
        return (
          <g key={idx}>
            <circle cx={mx} cy={y} r="6.5" fill={m.color} stroke="#FFFFFF" strokeWidth="2" />
            <text
              x={mx}
              y={y - 12 - (idx % 2) * 14}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={m.color}
              fontFamily="IBM Plex Mono, monospace"
            >
              {m.label}
            </text>
          </g>
        );
      })}
    </g>
  );

  // MULTIPLY AS "DE" (2D Area Subdivision)
  if (data.subtype === 'multiply' && data.num2 && data.den2) {
    const gridX = 120;
    const gridY = 36;
    const gridW = 320;
    const gridH = 170;
    const colW = gridW / data.den2;
    const rowH = gridH / data.den1;
    const showCut = interactiveToggle || activeStage >= 1;

    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">
            Multiplicar = tomar una parte <strong className="text-slate-900">de</strong> otra parte
          </span>
          <button
            type="button"
            onClick={() => setInteractiveToggle((v) => !v)}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {showCut ? 'Ver solo la segunda fracción' : `Cortar en ${data.den1} filas`}
          </button>
        </div>

        <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
          <svg viewBox="0 0 560 250" className="h-auto w-full max-h-[250px]" role="img" aria-label="Área visual de multiplicación de fracciones">
            <text
              x="280"
              y="22"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#0F172A"
              fontFamily="IBM Plex Mono, monospace"
            >
              {data.num1}/{data.den1} de {data.num2}/{data.den2}
            </text>

            {/* Base rectangle cells */}
            {Array.from({ length: data.den1 }).map((_, r) =>
              Array.from({ length: data.den2! }).map((__, c) => {
                const inCol = c < data.num2!;
                const inRow = showCut && r < data.num1;
                let fill = '#F8FAFC';
                if (inCol && inRow) fill = '#059669';
                else if (inCol) fill = '#BAE6FD';
                else if (inRow) fill = '#FEF3C7';

                return (
                  <rect
                    key={`${r}-${c}`}
                    x={gridX + c * colW}
                    y={gridY + r * rowH}
                    width={colW}
                    height={rowH}
                    fill={fill}
                    stroke="#64748B"
                    strokeWidth={showCut ? 1.5 : 0.8}
                  />
                );
              })
            )}
            <rect
              x={gridX}
              y={gridY}
              width={gridW}
              height={gridH}
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.5"
              rx="4"
            />

            {/* Column label (num2/den2) */}
            <text
              x={gridX + (data.num2 * colW) / 2}
              y={gridY + gridH + 22}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0284C7"
              fontFamily="IBM Plex Mono, monospace"
            >
              {data.num2}/{data.den2}
            </text>

            {/* Row label (num1/den1) */}
            {showCut && (
              <text
                x={gridX - 16}
                y={gridY + (data.num1 * rowH) / 2 + 4}
                textAnchor="end"
                fontSize="12"
                fontWeight="700"
                fill="#D97706"
                fontFamily="IBM Plex Mono, monospace"
              >
                {data.num1}/{data.den1}
              </text>
            )}

            {/* Legend */}
            <text
              x="280"
              y="242"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#059669"
              fontFamily="DM Sans, sans-serif"
            >
              {showCut
                ? `Zona verde = parte doble (${activeStage >= 2 ? `${data.resultNum} de ${data.resultDen}` : 'cuenta los cuadritos verdes del total'})`
                : `Primero sombreamos ${data.num2}/${data.den2} en columnas`}
            </text>
          </svg>
        </div>
      </div>
    );
  }

  // DIVIDE AS "¿CUÁNTAS VECES CABE?"
  if (data.subtype === 'divide' && data.num2 && data.den2) {
    const shownCopies = activeStage >= 2 ? data.resultNum : divideCount;
    const targetFrac = data.num1 / data.den1;
    const stepFrac = data.num2 / data.den2;

    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">
            Mide cuántas tiras de <strong className="font-mono text-slate-900">{data.num2}/{data.den2}</strong> caben dentro
          </span>
          {!isSolved && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDivideCount((c) => Math.max(1, c - 1))}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                aria-label="Quitar una tira medidora"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setDivideCount((c) => Math.min(data.den2!, c + 1))}
                className="min-h-[44px] rounded-xl border border-sky-200 bg-sky-50 px-3.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 whitespace-nowrap"
              >
                + Poner tira de {data.num2}/{data.den2}
              </button>
            </div>
          )}
        </div>

        <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
          <svg viewBox="0 0 560 225" className="h-auto w-full max-h-[225px]" role="img" aria-label="Tiras de división de fracciones">
            {/* Reference 1 entero */}
            {renderStrip(18, data.den1, data.den1, '#E2E8F0', 'Entero')}
            {/* Dividend strip */}
            {renderStrip(
              70,
              data.num1,
              data.den1,
              '#0284C7',
              data.den1 === 1 ? '1' : `${data.num1}/${data.den1}`
            )}

            {/* Vertical boundary guide */}
            <line
              x1={barX + targetFrac * barW}
              y1={64}
              x2={barX + targetFrac * barW}
              y2={175}
              stroke="#059669"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* Measured copies of divisor strip */}
            <text
              x="14"
              y="148"
              fontSize="12"
              fontWeight="700"
              fill="#059669"
              fontFamily="IBM Plex Mono, monospace"
            >
              Mide
            </text>
            {Array.from({ length: shownCopies }).map((_, i) => {
              const w = stepFrac * barW;
              const x = barX + i * w;
              const fits = (i + 1) * stepFrac <= targetFrac + 0.001;
              return (
                <g key={i}>
                  <rect
                    x={x + 1}
                    y={124}
                    width={Math.max(2, w - 2)}
                    height={36}
                    rx={6}
                    fill={fits ? '#059669' : '#E11D48'}
                    fillOpacity={0.9}
                  />
                  <text
                    x={x + w / 2}
                    y={146}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#FFFFFF"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    #{i + 1} ({data.num2}/{data.den2})
                  </text>
                </g>
              );
            })}

            <text
              x="280"
              y="198"
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#334155"
              fontFamily="DM Sans, sans-serif"
            >
              {shownCopies * stepFrac > targetFrac + 0.001
                ? '¡Te pasaste del límite verde! Quita una tira.'
                : Math.abs(shownCopies * stepFrac - targetFrac) < 0.001
                ? `¡Exacto! Caben ${shownCopies} tiras de ${data.num2}/${data.den2}.`
                : `Llevas ${shownCopies} tira${shownCopies > 1 ? 's' : ''} — prueba agregar más hasta la línea verde.`}
            </text>
          </svg>
        </div>
      </div>
    );
  }

  // COMPARE, EQUIVALENCE, ADD-SAME, SUB-SAME, ADD-DIFF, SUB-DIFF
  const showConverted =
    (data.subtype === 'add-diff' || data.subtype === 'sub-diff') &&
    (interactiveToggle || activeStage >= 1);
  const showOverlap =
    (data.subtype === 'compare' || data.subtype === 'equivalence') &&
    (interactiveToggle || activeStage >= 1);

  const actionLabel =
    data.subtype === 'add-diff' || data.subtype === 'sub-diff'
      ? showConverted
        ? 'Ocultar cortes iguales'
        : `Convertir a /${data.commonDen}`
      : data.subtype === 'equivalence' || data.subtype === 'compare'
      ? showOverlap
        ? 'Separar tiras'
        : 'Encimar tiras para comparar'
      : null;

  const lineMarkers: { frac: number; label: string; color: string }[] = [];
  if (data.subtype === 'compare' && data.den2) {
    lineMarkers.push({ frac: 1 / data.den1, label: `1/${data.den1}`, color: '#0284C7' });
    lineMarkers.push({ frac: 1 / data.den2, label: `1/${data.den2}`, color: '#D97706' });
  } else if (data.subtype === 'equivalence') {
    lineMarkers.push({ frac: data.num1 / data.den1, label: `${data.num1}/${data.den1}`, color: '#0284C7' });
  } else if (activeStage >= 2) {
    lineMarkers.push({
      frac: data.resultNum / data.resultDen,
      label: `${data.resultNum}/${data.resultDen}`,
      color: '#059669',
    });
  } else {
    lineMarkers.push({ frac: data.num1 / data.den1, label: `${data.num1}/${data.den1}`, color: '#0284C7' });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-600">
          Tiras de fracciones y recta numérica (0 a 1 entero)
        </span>
        {actionLabel && (
          <button
            type="button"
            onClick={() => setInteractiveToggle((v) => !v)}
            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              interactiveToggle
                ? 'border-sky-600 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {actionLabel}
          </button>
        )}
      </div>

      <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
        <svg viewBox="0 0 560 260" className="h-auto w-full max-h-[260px]" role="img" aria-label="Tiras horizontales de fracciones y recta numérica">
          {/* Reference 1 Entero */}
          {renderStrip(14, 1, 1, '#CBD5E1', '1 entero')}

          {/* Strip 1 */}
          {data.subtype === 'add-same' && data.num2 ? (
            renderStrip(
              64,
              data.num1,
              data.den1,
              '#0284C7',
              `${data.num1}/${data.den1}+${data.num2}/${data.den1}`,
              undefined,
              data.num2,
              '#059669'
            )
          ) : data.subtype === 'sub-same' && data.num2 ? (
            renderStrip(
              64,
              data.num1,
              data.den1,
              '#0284C7',
              `${data.num1}/${data.den1}−${data.num2}/${data.den1}`,
              undefined,
              undefined,
              undefined,
              data.num2
            )
          ) : (
            renderStrip(
              64,
              data.num1,
              data.den1,
              '#0284C7',
              `${data.num1}/${data.den1}`,
              showConverted ? data.commonDen : undefined
            )
          )}

          {/* Strip 2 (for compare, equivalence, add-diff, sub-diff) */}
          {data.den2 &&
            data.subtype !== 'add-same' &&
            data.subtype !== 'sub-same' && (
              <g
                style={{
                  transform: showOverlap ? 'translateY(-14px)' : 'translateY(0px)',
                  transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {renderStrip(
                  114,
                  data.subtype === 'equivalence'
                    ? activeStage >= 2
                      ? data.resultNum
                      : 0
                    : data.num2 || 1,
                  data.den2,
                  '#D97706',
                  data.subtype === 'equivalence'
                    ? activeStage >= 2
                      ? `${data.resultNum}/${data.den2}`
                      : `?/${data.den2}`
                    : `${data.num2}/${data.den2}`,
                  showConverted ? data.commonDen : undefined
                )}
              </g>
            )}

          {/* Vertical alignment guide for equivalence */}
          {data.subtype === 'equivalence' && (
            <line
              x1={barX + (data.num1 / data.den1) * barW}
              y1={58}
              x2={barX + (data.num1 / data.den1) * barW}
              y2={156}
              stroke="#059669"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
          )}

          {/* Result unified strip for diff-denominator when guided step >= 2 */}
          {(data.subtype === 'add-diff' || data.subtype === 'sub-diff') &&
            activeStage >= 2 &&
            data.commonDen &&
            renderStrip(
              162,
              data.resultNum,
              data.commonDen,
              '#059669',
              `=${data.resultNum}/${data.commonDen}`
            )}

          {/* Number Line at bottom */}
          {data.showNumberLine &&
            renderNumberLine(
              222,
              data.commonDen || Math.max(data.den1, data.den2 || data.den1),
              lineMarkers
            )}
        </svg>
      </div>
    </div>
  );
};

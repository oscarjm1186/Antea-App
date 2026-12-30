import React, { useState } from 'react';
import { DivisionVisualData } from '../../types';

interface DivisionGroupingSVGProps {
  data: DivisionVisualData;
  visualStage: number;
  isSolved: boolean;
}

export const DivisionGroupingSVG: React.FC<DivisionGroupingSVGProps> = ({
  data,
  visualStage,
  isSolved,
}) => {
  // Interactive round counter: Antea can distribute round-by-round to visualize equal sharing
  const [rounds, setRounds] = useState(0);
  const shownRounds = isSolved || visualStage >= 1 ? data.quotient : rounds;
  const distributedTotal = shownRounds * data.divisor;
  const remainingPool = data.dividend - distributedTotal;
  const showRemainderBox =
    data.remainder > 0 && (isSolved || visualStage >= 2 || shownRounds === data.quotient);

  const cols = Math.min(4, data.divisor);
  const rows = Math.ceil(data.divisor / cols);
  const boxW = cols === 4 ? 116 : cols === 3 ? 150 : 185;
  const boxH = rows > 1 ? 76 : 102;
  const gapX = 14;
  const gapY = 14;
  const totalW = cols * boxW + (cols - 1) * gapX;
  const startX = (540 - totalW) / 2;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-medium text-slate-600">
          Reparto visual:{' '}
          <span className="font-mono text-base font-bold text-slate-900">
            {data.dividend} ÷ {data.divisor}
          </span>
        </div>
        {!isSolved && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRounds(0)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reiniciar
            </button>
            <button
              type="button"
              onClick={() => setRounds((r) => Math.min(data.quotient, r + 1))}
              disabled={rounds >= data.quotient}
              className="min-h-[44px] rounded-xl bg-sky-600 px-3.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-45 whitespace-nowrap"
            >
              + Repartir 1 a cada grupo
            </button>
          </div>
        )}
      </div>

      <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
        <svg viewBox="0 0 540 272" className="h-auto w-full max-h-[270px]" role="img" aria-label={`Reparto visual de ${data.dividend} entre ${data.divisor}`}>
          {/* Top summary bar */}
          <text
            x="270"
            y="22"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="#334155"
            fontFamily="DM Sans, sans-serif"
          >
            {shownRounds === 0
              ? `Total por repartir: ${data.dividend} ${data.itemName} en ${data.divisor} ${data.groupName}`
              : `Repartidos: ${distributedTotal} · Sin repartir: ${remainingPool}`}
          </text>

          {/* Group trays */}
          {Array.from({ length: data.divisor }).map((_, gIdx) => {
            const col = gIdx % cols;
            const row = Math.floor(gIdx / cols);
            const x = startX + col * (boxW + gapX);
            const y = 38 + row * (boxH + gapY);

            const dotsPerRow = boxW > 130 ? 5 : 4;
            const dotR = shownRounds > 6 ? 6.5 : 8;

            return (
              <g key={gIdx}>
                <rect
                  x={x}
                  y={y}
                  width={boxW}
                  height={boxH}
                  rx="12"
                  fill="#FFFFFF"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <text
                  x={x + 10}
                  y={y + 18}
                  fontSize="11"
                  fontWeight="700"
                  fill="#475569"
                  fontFamily="DM Sans, sans-serif"
                >
                  Grupo {gIdx + 1}
                </text>
                <text
                  x={x + boxW - 10}
                  y={y + 18}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0284C7"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {shownRounds}
                </text>

                {/* Distributed tokens inside group */}
                {Array.from({ length: shownRounds }).map((__, dIdx) => {
                  const dc = dIdx % dotsPerRow;
                  const dr = Math.floor(dIdx / dotsPerRow);
                  const cx = x + 18 + dc * (dotR * 2 + 5);
                  const cy = y + 36 + dr * (dotR * 2 + 5);
                  return (
                    <circle
                      key={dIdx}
                      cx={cx}
                      cy={cy}
                      r={dotR}
                      fill="#0284C7"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Remainder Tray */}
          <g transform="translate(80, 220)">
            <rect
              x="0"
              y="0"
              width="380"
              height="42"
              rx="10"
              fill={showRemainderBox ? '#FEF3C7' : '#F1F5F9'}
              stroke={showRemainderBox ? '#D97706' : '#CBD5E1'}
              strokeWidth="1.5"
            />
            <text
              x="14"
              y="26"
              fontSize="12"
              fontWeight="700"
              fill={showRemainderBox ? '#92400E' : '#475569'}
              fontFamily="DM Sans, sans-serif"
            >
              {showRemainderBox
                ? `Residuo (sobran ${data.remainder}):`
                : remainingPool === 0
                ? '¡Reparto completo! Residuo = 0'
                : `Quedan por repartir: ${remainingPool}`}
            </text>
            {showRemainderBox &&
              Array.from({ length: data.remainder }).map((_, rIdx) => (
                <circle
                  key={rIdx}
                  cx={190 + rIdx * 22}
                  cy={21}
                  r={8}
                  fill="#D97706"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              ))}
          </g>
        </svg>
      </div>
    </div>
  );
};

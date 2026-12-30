import React, { useState } from 'react';
import { ExponentsVisualData } from '../../types';

interface PowerGeometrySVGProps {
  data: ExponentsVisualData;
  visualStage: number;
  isSolved: boolean;
}

export const PowerGeometrySVG: React.FC<PowerGeometrySVGProps> = ({
  data,
  visualStage,
  isSolved,
}) => {
  const [visibleLayers, setVisibleLayers] = useState<number>(data.base);
  const effectiveLayers =
    visualStage === 1 ? 1 : visualStage >= 2 || isSolved ? data.base : visibleLayers;

  if (data.exponent === 2) {
    // 2D Square Grid (n x n)
    const maxGridPx = 196;
    const gap = data.base > 6 ? 3 : 5;
    const cell = Math.floor((maxGridPx - gap * (data.base - 1)) / data.base);
    const totalSize = cell * data.base + gap * (data.base - 1);
    const startX = (520 - totalSize) / 2;
    const startY = 44;

    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">
            Cuadrado geométrico:{' '}
            <span className="font-mono font-bold text-slate-900">
              {data.askType === 'base' ? '? × ?' : `${data.base} × ${data.base}`}
            </span>
          </span>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-600" htmlFor="square-rows-slider">
              Filas iluminadas: <strong className="font-mono text-slate-900">{effectiveLayers}/{data.base}</strong>
            </label>
            <input
              id="square-rows-slider"
              type="range"
              min={1}
              max={data.base}
              value={effectiveLayers}
              onChange={(e) => setVisibleLayers(Number(e.target.value))}
              className="h-8 w-28 accent-sky-600"
            />
          </div>
        </div>

        <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
          <svg viewBox="0 0 520 278" className="h-auto w-full max-h-[270px]" role="img" aria-label={`Cuadrícula de ${data.base} por ${data.base}`}>
            {/* Top Dimension Label */}
            <text
              x={startX + totalSize / 2}
              y="28"
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="#0284C7"
              fontFamily="IBM Plex Mono, monospace"
            >
              {data.askType === 'base' && !isSolved && visualStage < 2 ? '? columnas' : `${data.base} columnas`}
            </text>

            {/* Left Dimension Label */}
            <text
              x={startX - 18}
              y={startY + totalSize / 2 + 4}
              textAnchor="end"
              fontSize="14"
              fontWeight="700"
              fill="#059669"
              fontFamily="IBM Plex Mono, monospace"
            >
              {data.askType === 'base' && !isSolved && visualStage < 2 ? '? filas' : `${data.base} filas`}
            </text>

            {/* Square Cells */}
            {Array.from({ length: data.base }).map((_, r) =>
              Array.from({ length: data.base }).map((__, c) => {
                const active = r < effectiveLayers;
                const x = startX + c * (cell + gap);
                const y = startY + r * (cell + gap);
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={x}
                    y={y}
                    width={cell}
                    height={cell}
                    rx={data.base > 6 ? 3 : 6}
                    fill={active ? (r % 2 === 0 ? '#0284C7' : '#0EA5E9') : '#E2E8F0'}
                    stroke={active ? '#0369A1' : '#CBD5E1'}
                    strokeWidth="1"
                  />
                );
              })
            )}

            {/* Bottom Summary */}
            <text
              x="260"
              y="266"
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#334155"
              fontFamily="IBM Plex Mono, monospace"
            >
              {effectiveLayers} fila{effectiveLayers > 1 ? 's' : ''} × {data.askType === 'base' && !isSolved && visualStage < 2 ? '?' : data.base} ={' '}
              {data.askType === 'value' && !isSolved && visualStage < 2
                ? `${effectiveLayers === data.base ? '?' : effectiveLayers * data.base}`
                : effectiveLayers * data.base}{' '}
              bloques
            </text>
          </svg>
        </div>
      </div>
    );
  }

  // 3D ISOMETRIC CUBE (n^3) WITH LAYER CONTROL
  const n = data.base;
  const tile = n === 4 ? 19 : n === 3 ? 25 : 34;
  const dx = tile * 0.866;
  const dy = tile * 0.5;
  const originX = 260;
  const originY = n === 4 ? 188 : n === 3 ? 182 : 172;

  const layerColors = [
    { top: '#38BDF8', left: '#0284C7', right: '#0369A1' },
    { top: '#34D399', left: '#059669', right: '#047857' },
    { top: '#FBBF24', left: '#D97706', right: '#B45309' },
    { top: '#FB7185', left: '#E11D48', right: '#BE123C' },
  ];

  const cubes: React.ReactNode[] = [];
  // Painter's algorithm: z (bottom to top), x (back to front), y (back to front)
  for (let z = 0; z < effectiveLayers; z++) {
    const palette = layerColors[z % layerColors.length];
    const layerLift = effectiveLayers < n ? z * 4 : 0;
    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) {
        const sx = originX + (x - y) * dx;
        const sy = originY + (x + y) * dy - z * tile - layerLift;

        const topPts = `${sx},${sy - tile} ${sx + dx},${sy - tile + dy} ${sx},${sy - tile + 2 * dy} ${sx - dx},${sy - tile + dy}`;
        const leftPts = `${sx - dx},${sy - tile + dy} ${sx},${sy - tile + 2 * dy} ${sx},${sy + 2 * dy} ${sx - dx},${sy + dy}`;
        const rightPts = `${sx + dx},${sy - tile + dy} ${sx},${sy - tile + 2 * dy} ${sx},${sy + 2 * dy} ${sx + dx},${sy + dy}`;

        cubes.push(
          <g key={`${x}-${y}-${z}`}>
            <polygon points={topPts} fill={palette.top} stroke="#FFFFFF" strokeWidth="1" />
            <polygon points={leftPts} fill={palette.left} stroke="#FFFFFF" strokeWidth="1" />
            <polygon points={rightPts} fill={palette.right} stroke="#FFFFFF" strokeWidth="1" />
          </g>
        );
      }
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-600">
          Cubo por capas: <strong className="font-mono text-slate-900">{n} × {n} × {n}</strong>
        </span>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600" htmlFor="cube-layers-slider">
            Capas visibles: <strong className="font-mono text-slate-900">{effectiveLayers}/{n}</strong>
          </label>
          <input
            id="cube-layers-slider"
            type="range"
            min={1}
            max={n}
            value={effectiveLayers}
            onChange={(e) => setVisibleLayers(Number(e.target.value))}
            className="h-8 w-28 accent-emerald-600"
          />
        </div>
      </div>

      <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
        <svg viewBox="0 0 520 278" className="h-auto w-full max-h-[270px]" role="img" aria-label={`Cubo isométrico de ${n} por ${n} por ${n}`}>
          <text
            x="260"
            y="24"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#0F172A"
            fontFamily="DM Sans, sans-serif"
          >
            Cada capa tiene {n} × {n} = {n * n} cubitos
          </text>

          {cubes}

          <text
            x="260"
            y="264"
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill="#334155"
            fontFamily="IBM Plex Mono, monospace"
          >
            {effectiveLayers} capa{effectiveLayers > 1 ? 's' : ''} de {n * n} cubitos
            {effectiveLayers < n || isSolved || visualStage >= 2
              ? ` = ${effectiveLayers * n * n}`
              : ' = ?'}
          </text>
        </svg>
      </div>
    </div>
  );
};

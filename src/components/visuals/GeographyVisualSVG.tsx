import React from 'react';

interface GeographyVisualSVGProps {
  visualType: 'mexico-map' | 'world-map' | 'relief' | 'campo-card';
  highlightId?: string;
  showHintHighlight?: boolean;
}

export const GeographyVisualSVG: React.FC<GeographyVisualSVGProps> = ({
  visualType,
  highlightId,
  showHintHighlight = true,
}) => {
  if (visualType === 'mexico-map') {
    const regions = [
      { id: 'noroeste', label: 'Noroeste', d: 'M42,52 L82,52 L116,134 L98,144 L60,82 Z M104,54 L168,58 L168,148 L128,144 Z', lx: 122, ly: 100 },
      { id: 'norte', label: 'Norte', d: 'M168,58 L254,68 L244,158 L168,148 Z', lx: 208, ly: 108 },
      { id: 'noreste', label: 'Noreste', d: 'M254,68 L314,96 L296,170 L244,158 Z', lx: 278, ly: 124 },
      { id: 'occidente', label: 'Occidente', d: 'M152,148 L224,156 L220,218 L156,196 Z', lx: 188, ly: 184 },
      { id: 'centro', label: 'Centro (CDMX)', d: 'M224,156 L284,166 L280,220 L220,218 Z', lx: 252, ly: 192 },
      { id: 'golfo', label: 'Golfo', d: 'M284,166 L326,172 L348,228 L296,226 Z', lx: 314, ly: 204 },
      { id: 'sur', label: 'Sur', d: 'M220,218 L348,228 L374,264 L272,258 Z', lx: 296, ly: 245 },
      { id: 'peninsula', label: 'Península', d: 'M368,184 L452,168 L458,236 L374,244 Z', lx: 414, ly: 208 },
    ];

    return (
      <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
        <svg viewBox="0 0 520 290" className="h-auto w-full max-h-[260px]" role="img" aria-label="Mapa regional interactivo de México">
          {/* Ocean Labels */}
          <text x="86" y="218" fontSize="11" fontWeight="600" fill="#0284C7" fontFamily="DM Sans, sans-serif">
            Océano Pacífico
          </text>
          <text x="366" y="132" fontSize="11" fontWeight="600" fill="#0284C7" fontFamily="DM Sans, sans-serif">
            Golfo de México
          </text>
          <text x="456" y="254" fontSize="10" fontWeight="600" fill="#0284C7" fontFamily="DM Sans, sans-serif">
            Mar Caribe
          </text>

          {/* Stylized Mexico Regions */}
          {regions.map((r) => {
            const active = showHintHighlight && highlightId === r.id;
            return (
              <g key={r.id}>
                <path
                  d={r.d}
                  fill={active ? '#059669' : '#E2E8F0'}
                  stroke={active ? '#064E3B' : '#FFFFFF'}
                  strokeWidth={active ? 2.5 : 2}
                  strokeLinejoin="round"
                />
                <text
                  x={r.lx}
                  y={r.ly}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={active ? '700' : '600'}
                  fill={active ? '#FFFFFF' : '#475569'}
                  fontFamily="DM Sans, sans-serif"
                >
                  {r.label}
                </text>
              </g>
            );
          })}

          {/* Compass Rose */}
          <g transform="translate(468, 44)">
            <circle cx="0" cy="0" r="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <text x="0" y="-6" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">N</text>
            <text x="0" y="14" textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748B">S</text>
            <text x="11" y="4" textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748B">E</text>
            <text x="-11" y="4" textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748B">O</text>
          </g>
        </svg>
      </div>
    );
  }

  if (visualType === 'world-map') {
    const continents = [
      { id: 'america', label: 'América', d: 'M82,46 L158,46 L168,118 L138,136 L166,184 L138,236 L112,216 L110,148 L72,96 Z', lx: 122, ly: 112 },
      { id: 'europa', label: 'Europa', d: 'M242,48 L314,44 L318,98 L244,100 Z', lx: 278, ly: 76 },
      { id: 'africa', label: 'África', d: 'M244,112 L322,112 L338,162 L302,226 L262,218 L240,154 Z', lx: 286, ly: 162 },
      { id: 'asia', label: 'Asia', d: 'M318,44 L452,54 L466,134 L388,158 L322,112 Z', lx: 392, ly: 98 },
      { id: 'oceania', label: 'Oceanía', d: 'M398,176 L472,176 L476,222 L404,220 Z', lx: 436, ly: 202 },
      { id: 'antartida', label: 'Antártida', d: 'M120,256 L420,256 L434,278 L106,278 Z', lx: 270, ly: 272 },
    ];

    const isPacific = highlightId === 'pacifico';
    const isAtlantic = highlightId === 'atlantico';

    return (
      <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
        <svg viewBox="0 0 520 290" className="h-auto w-full max-h-[260px]" role="img" aria-label="Mapa de continentes y océanos del mundo">
          <rect x="10" y="10" width="500" height="270" rx="14" fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="1.5" />

          {/* Highlighted Ocean Regions */}
          {showHintHighlight && isPacific && (
            <g>
              <rect x="12" y="40" width="66" height="200" rx="10" fill="#0284C7" fillOpacity="0.28" stroke="#0284C7" strokeDasharray="5 4" />
              <text x="45" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">Pacífico</text>
            </g>
          )}
          {showHintHighlight && isAtlantic && (
            <g>
              <rect x="172" y="54" width="62" height="184" rx="10" fill="#0284C7" fillOpacity="0.28" stroke="#0284C7" strokeDasharray="5 4" />
              <text x="203" y="146" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">Atlántico</text>
            </g>
          )}

          {!isPacific && (
            <text x="44" y="152" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Pacífico</text>
          )}
          {!isAtlantic && (
            <text x="204" y="152" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Atlántico</text>
          )}
          <text x="358" y="204" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369A1">Índico</text>

          {/* Continents */}
          {continents.map((c) => {
            const active = showHintHighlight && highlightId === c.id;
            return (
              <g key={c.id}>
                <path
                  d={c.d}
                  fill={active ? '#059669' : '#FFFFFF'}
                  stroke={active ? '#064E3B' : '#94A3B8'}
                  strokeWidth={active ? 2.5 : 1.5}
                  strokeLinejoin="round"
                />
                <text
                  x={c.lx}
                  y={c.ly}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={active ? '#FFFFFF' : '#334155'}
                  fontFamily="DM Sans, sans-serif"
                >
                  {c.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // RELIEF & NATURAL REGIONS CROSS-SECTION SVG
  const active = showHintHighlight ? highlightId : undefined;
  return (
    <div className="lab-grid-bg rounded-2xl border border-slate-200 p-3 sm:p-4">
      <svg viewBox="0 0 520 250" className="h-auto w-full max-h-[240px]" role="img" aria-label="Perfil de relieve y regiones naturales de México">
        {/* Sky backdrop */}
        <rect x="10" y="10" width="500" height="230" rx="14" fill="#F0F9FF" stroke="#E2E8F0" />

        {/* Desierto (Left) */}
        <g opacity={!active || active === 'desierto' ? 1 : 0.42}>
          <path d="M10,190 Q70,175 125,188 L125,240 L10,240 Z" fill="#FDE68A" stroke="#D97706" strokeWidth={active === 'desierto' ? 2.5 : 1} />
          <rect x="52" y="156" width="8" height="28" rx="4" fill="#059669" />
          <rect x="44" y="164" width="10" height="5" rx="2" fill="#059669" />
          <text x="66" y="224" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">Desierto</text>
        </g>

        {/* Meseta / Altiplanicie */}
        <g opacity={!active || active === 'meseta' ? 1 : 0.42}>
          <path d="M115,188 L148,132 L238,132 L255,188 L255,240 L115,240 Z" fill="#E2E8F0" stroke={active === 'meseta' ? '#0284C7' : '#64748B'} strokeWidth={active === 'meseta' ? 3 : 1.2} />
          <text x="192" y="158" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">Meseta</text>
          <text x="192" y="172" textAnchor="middle" fontSize="9.5" fill="#475569">Altiplanicie</text>
        </g>

        {/* Volcanes / Sistema Volcánico */}
        <g opacity={!active || active === 'volcanes' ? 1 : 0.42}>
          <polygon points="232,190 296,62 356,190" fill="#64748B" stroke={active === 'volcanes' ? '#0F172A' : '#475569'} strokeWidth={active === 'volcanes' ? 2.5 : 1} />
          <polygon points="279,96 296,62 313,96 303,90 296,98 289,90" fill="#FFFFFF" />
          <path d="M296,56 Q306,42 320,44" fill="none" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <text x="296" y="216" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Volcanes</text>
        </g>

        {/* Selva Húmeda */}
        <g opacity={!active || active === 'selva' ? 1 : 0.42}>
          <path d="M342,190 Q385,178 430,190 L430,240 L342,240 Z" fill="#BBF7D0" stroke={active === 'selva' ? '#059669' : '#10B981'} strokeWidth={active === 'selva' ? 2.5 : 1} />
          <circle cx="372" cy="164" r="16" fill="#059669" />
          <circle cx="398" cy="158" r="19" fill="#10B981" />
          <circle cx="416" cy="170" r="14" fill="#047857" />
          <text x="390" y="224" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">Selva</text>
        </g>

        {/* Costa y Ríos */}
        <g opacity={!active || active === 'costa' ? 1 : 0.42}>
          <path d="M430,190 L510,190 L510,240 L430,240 Z" fill="#38BDF8" stroke={active === 'costa' ? '#0284C7' : '#0EA5E9'} strokeWidth={active === 'costa' ? 2.5 : 1} />
          <text x="470" y="220" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Río / Costa</text>
        </g>
      </svg>
    </div>
  );
};

'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Crosshair, Minus, Plus, Layers, Info } from 'lucide-react';
import {
  DISPLACEMENT_CORRIDORS,
  EUPHRATES_PATH,
  GOVERNORATE_CENTERS,
  GOVERNORATE_PATHS,
  GRATICULE_LATS,
  GRATICULE_LONS,
  HEALTH_FACILITIES,
  MAP_HEIGHT,
  MAP_WIDTH,
  NEIGHBOR_LABELS,
  ORONTES_PATH,
  projectCoord,
  type GovernorateCode,
  type HealthFacilityNode,
} from '@/lib/syria-geo';
import {
  GAP_COLORS,
  SEVERITY_COLORS,
  formatCompact,
  getGapLevel,
  getMetricsForSector,
  getSeverityBand,
  type GovernorateSnapshot,
  type SectorId,
} from '@/lib/syria-data';
import { COPY, type Lang } from '@/lib/i18n';

export interface MapLayersState {
  severity: boolean;
  gapOverlay: boolean;
  displacement: boolean;
  healthFacilities: boolean;
}

interface SyriaMapProps {
  lang: Lang;
  governorates: GovernorateSnapshot[];
  matchedCodes: Set<GovernorateCode>;
  selectedGov: GovernorateCode | null;
  hoveredGov: GovernorateCode | null;
  sector: SectorId;
  layers: MapLayersState;
  onSelectGov: (code: GovernorateCode) => void;
  onHoverGov: (code: GovernorateCode | null) => void;
  leftOffset?: boolean;
  rightOffset?: boolean;
  bottomOffset?: boolean;
}

export default function SyriaMap({
  lang,
  governorates,
  matchedCodes,
  selectedGov,
  hoveredGov,
  sector,
  layers,
  onSelectGov,
  onHoverGov,
  leftOffset = false,
  rightOffset = false,
  bottomOffset = false,
}: SyriaMapProps) {
  const t = COPY[lang];
  const containerRef = useRef<HTMLDivElement>(null);

  // Interactive zoom & pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  // Hover tooltip position and container dimensions (updated inside event handler)
  const [pointer, setPointer] = useState<{ x: number; y: number; w: number; h: number }>({
    x: 0,
    y: 0,
    w: 1200,
    h: 700,
  });
  const [hoveredFacility, setHoveredFacility] = useState<HealthFacilityNode | null>(null);

  const govMap = useMemo(() => {
    const m = new Map<GovernorateCode, GovernorateSnapshot>();
    governorates.forEach((g) => m.set(g.code, g));
    return m;
  }, [governorates]);

  const maxIdps = useMemo(
    () => Math.max(1, ...governorates.map((g) => g.idps)),
    [governorates]
  );

  // Order polygons so Damascus enclave renders last (always clickable above Rural Damascus)
  const renderOrder = useMemo(() => {
    const list = governorates.map((g) => g.code);
    return list.sort((a, b) => {
      if (a === 'SY01') return 1;
      if (b === 'SY01') return -1;
      if (a === selectedGov) return 1;
      if (b === selectedGov) return -1;
      if (a === hoveredGov) return 1;
      if (b === hoveredGov) return -1;
      return 0;
    });
  }, [governorates, selectedGov, hoveredGov]);

  const activeHoverGov = hoveredGov ? govMap.get(hoveredGov) : null;
  const activeHoverMetrics = activeHoverGov ? getMetricsForSector(activeHoverGov, sector) : null;

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(0.85, Math.min(2.6, Number((prev + delta).toFixed(2))));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPointer({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        w: rect.width,
        h: rect.height,
      });
    }
    if (isDragging && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan({
        x: Math.max(-280, Math.min(280, dragStartRef.current.panX + dx)),
        y: Math.max(-220, Math.min(220, dragStartRef.current.panY + dy)),
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    handleZoom(e.deltaY < 0 ? 0.18 : -0.18);
  };

  // Tooltip safe placement within container
  const tooltipX = pointer.x + 240 > pointer.w ? Math.max(12, pointer.x - 248) : pointer.x + 16;
  const tooltipY = pointer.y + 185 > pointer.h ? Math.max(12, pointer.y - 170) : pointer.y + 16;

  // Pure logical inset classes auto-flip with dir="rtl" / dir="ltr"
  const legendPositionClass = leftOffset ? 'start-[344px]' : 'start-4';
  const zoomPositionClass = rightOffset ? 'end-[372px]' : 'end-4';

  return (
    <div
      ref={containerRef}
      className={`gis-canvas-grid relative h-full w-full select-none overflow-hidden ${
        zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        onHoverGov(null);
        setHoveredFacility(null);
      }}
      onWheel={handleWheel}
    >
      {/* Subtle decorative topographic rings on background canvas */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <ellipse cx={455} cy={318} rx={440} ry={290} fill="none" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 6" />
        <ellipse cx={455} cy={318} rx={340} ry={225} fill="none" stroke="#1E293B" strokeWidth="0.8" />
        <ellipse cx={455} cy={318} rx={240} ry={160} fill="none" stroke="#1E293B" strokeWidth="0.6" strokeDasharray="2 8" />
      </svg>

      {/* Main interactive SVG map viewport */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-all duration-200 ease-out pt-3 ${
          leftOffset ? 'lg:ps-[336px]' : ''
        } ${rightOffset ? 'lg:pe-[364px]' : ''} ${
          bottomOffset ? 'pb-[208px]' : 'pb-[60px]'
        }`}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="h-full w-full max-w-[1060px] drop-shadow-[0_18px_50px_rgba(0,0,0,0.65)] transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          role="img"
          aria-label={
            lang === 'ar'
              ? 'خريطة تفاعلية لمحافظات سوريا الأربع عشرة توضح شدة الاحتياجات الإنسانية'
              : 'Interactive choropleth map of Syria’s 14 governorates displaying humanitarian needs severity'
          }
        >
          <defs>
            {/* Critical coverage gap (<40%): electric cyan diagonal hatching */}
            <pattern
              id="gap-critical-hatch"
              width="9"
              height="9"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(42)"
            >
              <line x1="0" y1="0" x2="0" y2="9" stroke="#00E5FF" strokeWidth="2.2" strokeOpacity="0.62" />
            </pattern>

            {/* Moderate coverage gap (40–69%): subtle violet micro-hatch */}
            <pattern
              id="gap-moderate-hatch"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-42)"
            >
              <line x1="0" y1="0" x2="0" y2="10" stroke="#A855F7" strokeWidth="1.2" strokeOpacity="0.34" />
            </pattern>

            {/* Adequate coverage (≥70%): subtle emerald dot matrix */}
            <pattern id="gap-adequate-dots" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.15" fill="#10B981" fillOpacity="0.38" />
            </pattern>

            {/* Selection outer glow */}
            <filter id="glow-selected" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* IDP bubble soft glow */}
            <filter id="glow-idp" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Lat/Lon Graticule Lines */}
          <g className="pointer-events-none" opacity="0.28">
            {GRATICULE_LATS.map((lat) => {
              const [, y] = projectCoord([35.5, lat]);
              return (
                <g key={`lat-${lat}`}>
                  <line x1="0" y1={y} x2={MAP_WIDTH} y2={y} stroke="#233047" strokeWidth="0.7" strokeDasharray="3 5" />
                  <text
                    x="14"
                    y={y - 4}
                    fill="#64748B"
                    fontSize="9"
                    className="font-mono tabular-nums"
                  >
                    {lat}°N
                  </text>
                </g>
              );
            })}
            {GRATICULE_LONS.map((lon) => {
              const [x] = projectCoord([lon, 35]);
              return (
                <g key={`lon-${lon}`}>
                  <line x1={x} y1="0" x2={x} y2={MAP_HEIGHT} stroke="#233047" strokeWidth="0.7" strokeDasharray="3 5" />
                  <text
                    x={x + 4}
                    y={MAP_HEIGHT - 12}
                    fill="#64748B"
                    fontSize="9"
                    className="font-mono tabular-nums"
                  >
                    {lon}°E
                  </text>
                </g>
              );
            })}
          </g>

          {/* Neighboring region labels */}
          <g className="pointer-events-none">
            {NEIGHBOR_LABELS.map((lbl) => {
              const [x, y] = projectCoord(lbl.lonLat);
              return (
                <text
                  key={lbl.id}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  fill={lbl.isWater ? '#38BDF8' : '#475569'}
                  fillOpacity={lbl.isWater ? 0.42 : 0.72}
                  fontSize={lbl.isWater ? 11 : 10}
                  letterSpacing={lbl.isWater ? '0.06em' : '0.2em'}
                  fontWeight={500}
                  fontStyle={lbl.isWater ? 'italic' : 'normal'}
                >
                  {lang === 'ar' ? lbl.ar : lbl.en}
                </text>
              );
            })}
          </g>

          {/* Governorate Choropleth Layer */}
          <g>
            {renderOrder.map((code) => {
              const gov = govMap.get(code);
              if (!gov) return null;
              const metrics = getMetricsForSector(gov, sector);
              const band = getSeverityBand(metrics.severity);
              const sevColor = SEVERITY_COLORS[band];
              const gapLevel = getGapLevel(metrics.coveragePct);
              const isMatched = matchedCodes.has(code);
              const isSelected = selectedGov === code;
              const isHovered = hoveredGov === code;

              const baseFill = layers.severity ? sevColor : '#152036';
              const baseFillOpacity = !isMatched
                ? 0.14
                : layers.severity
                ? isSelected
                  ? 0.88
                  : isHovered
                  ? 0.82
                  : 0.62
                : isSelected
                ? 0.92
                : 0.72;

              const strokeColor = isSelected
                ? '#F8FAFC'
                : isHovered
                ? '#38BDF8'
                : layers.gapOverlay && gapLevel === 'critical' && isMatched
                ? '#00E5FF'
                : '#0A1220';

              const strokeWidth = isSelected ? 2.6 : isHovered ? 2 : 1.3;

              return (
                <g
                  key={code}
                  role="button"
                  tabIndex={0}
                  aria-label={`${lang === 'ar' ? gov.nameAr : gov.nameEn} (${gov.code}), ${
                    t.severityBands[band]
                  } ${metrics.severity.toFixed(1)}, ${t.coverage} ${metrics.coveragePct}%`}
                  className="cursor-pointer outline-none focus-visible:outline-none"
                  onClick={() => onSelectGov(code)}
                  onMouseEnter={() => onHoverGov(code)}
                  onMouseLeave={() => onHoverGov(null)}
                  onFocus={() => onHoverGov(code)}
                  onBlur={() => onHoverGov(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectGov(code);
                    }
                  }}
                >
                  <path
                    d={GOVERNORATE_PATHS[code]}
                    fill={baseFill}
                    fillOpacity={baseFillOpacity}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeLinejoin="round"
                    filter={isSelected ? 'url(#glow-selected)' : undefined}
                    className="transition-[fill,fill-opacity,stroke] duration-200"
                  />

                  {/* Coverage Gap Overlay hatching */}
                  {layers.gapOverlay && isMatched && (
                    <path
                      d={GOVERNORATE_PATHS[code]}
                      fill={
                        gapLevel === 'critical'
                          ? 'url(#gap-critical-hatch)'
                          : gapLevel === 'moderate'
                          ? 'url(#gap-moderate-hatch)'
                          : 'url(#gap-adequate-dots)'
                      }
                      stroke={gapLevel === 'critical' ? '#00E5FF' : 'none'}
                      strokeOpacity={gapLevel === 'critical' ? 0.55 : 0}
                      strokeWidth={gapLevel === 'critical' ? 1.1 : 0}
                      strokeDasharray={gapLevel === 'critical' ? '4 2' : undefined}
                      pointerEvents="none"
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Stylized Rivers (Euphrates & Orontes) */}
          <g className="pointer-events-none">
            <path
              d={EUPHRATES_PATH}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.4"
              strokeOpacity="0.48"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={ORONTES_PATH}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.2"
              strokeOpacity="0.3"
              strokeLinecap="round"
            />
          </g>

          {/* Displacement Layer: Corridors + Proportional IDP Bubbles */}
          {layers.displacement && (
            <g className="pointer-events-none">
              {DISPLACEMENT_CORRIDORS.map((cor) => {
                const [x1, y1] = GOVERNORATE_CENTERS[cor.from];
                const [x2, y2] = GOVERNORATE_CENTERS[cor.to];
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 - 22;
                return (
                  <path
                    key={cor.id}
                    d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`}
                    fill="none"
                    stroke="#FACC15"
                    strokeOpacity={0.28 + cor.intensity * 0.25}
                    strokeWidth={1 + cor.intensity * 1.4}
                    strokeDasharray="4 4"
                  />
                );
              })}

              {governorates.map((gov) => {
                if (!matchedCodes.has(gov.code)) return null;
                const [cx, cy] = GOVERNORATE_CENTERS[gov.code];
                const r = 7 + Math.sqrt(gov.idps / maxIdps) * 24;
                return (
                  <g key={`idp-${gov.code}`}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="#FACC15"
                      fillOpacity={0.14}
                      stroke="#FACC15"
                      strokeOpacity={0.7}
                      strokeWidth={1.2}
                      filter="url(#glow-idp)"
                    />
                    <circle cx={cx} cy={cy} r={2.4} fill="#FEF08A" />
                  </g>
                );
              })}
            </g>
          )}

          {/* Health Facilities Layer */}
          {layers.healthFacilities && (
            <g>
              {HEALTH_FACILITIES.map((fac) => {
                if (!matchedCodes.has(fac.gov)) return null;
                const [x, y] = projectCoord(fac.lonLat);
                const color =
                  fac.status === 'functional'
                    ? '#10B981'
                    : fac.status === 'partial'
                    ? '#FACC15'
                    : '#FB7185';
                return (
                  <g
                    key={fac.id}
                    className="cursor-pointer"
                    onMouseEnter={() => {
                      setHoveredFacility(fac);
                      onHoverGov(fac.gov);
                    }}
                    onMouseLeave={() => setHoveredFacility(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectGov(fac.gov);
                    }}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={6.2}
                      fill="#070B12"
                      fillOpacity={0.92}
                      stroke={color}
                      strokeWidth={1.5}
                    />
                    {/* Medical cross glyph */}
                    <path
                      d={`M${x - 2.6},${y} H${x + 2.6} M${x},${y - 2.6} V${y + 2.6}`}
                      stroke={color}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Governorate Labels & Compact Severity Readouts */}
          <g className="pointer-events-none">
            {governorates.map((gov) => {
              const [cx, cy] = GOVERNORATE_CENTERS[gov.code];
              const isMatched = matchedCodes.has(gov.code);
              const isSelected = selectedGov === gov.code;
              const isHovered = hoveredGov === gov.code;
              const metrics = getMetricsForSector(gov, sector);
              const isTiny = gov.code === 'SY01' || gov.code === 'SY14' || gov.code === 'SY10';
              const labelY = gov.code === 'SY01' ? cy - 16 : gov.code === 'SY14' ? cy + 16 : cy;
              const labelX = gov.code === 'SY06' ? cx - 26 : gov.code === 'SY10' ? cx - 28 : cx;

              return (
                <g
                  key={`lbl-${gov.code}`}
                  opacity={isMatched ? 1 : 0.25}
                  className="transition-opacity duration-200"
                >
                  <text
                    x={labelX}
                    y={labelY - (isTiny ? 0 : 2)}
                    textAnchor="middle"
                    fill={isSelected || isHovered ? '#FFFFFF' : '#F1F5F9'}
                    fontSize={isTiny ? 9.5 : 11}
                    fontWeight={isSelected ? 700 : 600}
                    style={{
                      paintOrder: 'stroke',
                      stroke: 'rgba(7,11,18,0.92)',
                      strokeWidth: '3.4px',
                      strokeLinejoin: 'round',
                    }}
                  >
                    {lang === 'ar' ? gov.nameAr : gov.nameEn}
                  </text>
                  {!isTiny && (
                    <text
                      x={labelX}
                      y={labelY + 11}
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontSize="9.2"
                      className="font-mono tabular-nums"
                      style={{
                        paintOrder: 'stroke',
                        stroke: 'rgba(7,11,18,0.9)',
                        strokeWidth: '3px',
                        strokeLinejoin: 'round',
                      }}
                    >
                      {metrics.severity.toFixed(1)} · {metrics.coveragePct}%
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Hover Tooltip */}
      {activeHoverGov && activeHoverMetrics && (
        <div
          className="hud-glass-strong pointer-events-none absolute z-30 w-[236px] rounded-xl p-3 shadow-2xl"
          style={{ left: tooltipX, top: tooltipY }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-[#F1F5F9]">
                {lang === 'ar' ? activeHoverGov.nameAr : activeHoverGov.nameEn}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                <span className="font-mono tabular-nums">{activeHoverGov.code}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'ar' ? activeHoverGov.nameEn : activeHoverGov.nameAr}</span>
              </div>
            </div>
            <span
              className="shrink-0 rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#070B12]"
              style={{
                backgroundColor: SEVERITY_COLORS[getSeverityBand(activeHoverMetrics.severity)],
              }}
            >
              {activeHoverMetrics.severity.toFixed(1)}
            </span>
          </div>

          {hoveredFacility && (
            <div className="mt-2 rounded-lg border border-[#233047] bg-[#070B12]/70 px-2 py-1.5 text-[11px]">
              <div className="font-medium text-[#38BDF8]">
                {lang === 'ar' ? hoveredFacility.nameAr : hoveredFacility.nameEn}
              </div>
              <div className="text-[#94A3B8]">
                {hoveredFacility.status === 'functional'
                  ? t.facFunctional
                  : hoveredFacility.status === 'partial'
                  ? t.facPartial
                  : t.facNonFunctional}
              </div>
            </div>
          )}

          <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#233047] pt-2 text-[11px]">
            <div>
              <div className="text-[#94A3B8]">{t.peopleInNeed}</div>
              <div className="font-mono font-semibold tabular-nums text-[#F1F5F9]">
                {formatCompact(activeHoverMetrics.pin, lang)}
              </div>
            </div>
            <div>
              <div className="text-[#94A3B8]">{t.coverage}</div>
              <div
                className="font-mono font-semibold tabular-nums"
                style={{ color: GAP_COLORS[getGapLevel(activeHoverMetrics.coveragePct)] }}
              >
                {activeHoverMetrics.coveragePct}%
              </div>
            </div>
            <div>
              <div className="text-[#94A3B8]">{t.mapControls.idpsShort}</div>
              <div className="font-mono font-medium tabular-nums text-[#F1F5F9]">
                {formatCompact(activeHoverGov.idps, lang)}
              </div>
            </div>
            <div>
              <div className="text-[#94A3B8]">{t.mapControls.partnersShort}</div>
              <div className="font-mono font-medium tabular-nums text-[#F1F5F9]">
                {activeHoverGov.activePartners}
              </div>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[10px] text-[#38BDF8]">
            <Info className="h-3 w-3 shrink-0" />
            <span>{t.mapControls.clickToInspect}</span>
          </div>
        </div>
      )}

      {/* Map Zoom Controls */}
      <div
        className={`absolute top-4 z-20 hidden flex-col gap-1 transition-all duration-200 md:flex ${zoomPositionClass}`}
      >
        <button
          type="button"
          onClick={() => handleZoom(0.25)}
          aria-label={t.mapControls.zoomIn}
          title={t.mapControls.zoomIn}
          className="hud-glass flex h-9 w-9 items-center justify-center rounded-lg text-[#F1F5F9] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(-0.25)}
          aria-label={t.mapControls.zoomOut}
          title={t.mapControls.zoomOut}
          className="hud-glass flex h-9 w-9 items-center justify-center rounded-lg text-[#F1F5F9] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label={t.mapControls.resetView}
          title={t.mapControls.resetView}
          className="hud-glass flex h-9 w-9 items-center justify-center rounded-lg text-[#F1F5F9] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <Crosshair className="h-4 w-4" />
        </button>
      </div>

      {/* Dynamic Legend (updates with active layer toggles) */}
      <div
        className={`hud-glass pointer-events-auto absolute z-20 hidden max-w-[235px] rounded-xl p-3 text-[11px] transition-all duration-200 lg:block ${legendPositionClass} ${
          bottomOffset ? 'bottom-[216px]' : 'bottom-[64px]'
        }`}
      >
        <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#F1F5F9]">
          <Layers className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>{t.legendTitle}</span>
        </div>

        <div className="space-y-2.5">
          {layers.severity && (
            <div>
              <div className="mb-1 text-[10px] text-[#94A3B8]">{t.severityScale}</div>
              <div className="grid grid-cols-5 gap-1">
                {([1, 2, 3, 4, 5] as const).map((band) => (
                  <div key={band} className="flex flex-col items-center gap-0.5">
                    <span
                      className="h-2.5 w-full rounded-sm"
                      style={{ backgroundColor: SEVERITY_COLORS[band] }}
                    />
                    <span className="font-mono text-[9px] tabular-nums text-[#94A3B8]">
                      {band}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-0.5 flex justify-between text-[9px] text-[#64748B]">
                <span>{t.severityBands[1]}</span>
                <span>{t.severityBands[5]}</span>
              </div>
            </div>
          )}

          {layers.gapOverlay && (
            <div className="border-t border-[#233047] pt-2">
              <div className="mb-1 text-[10px] text-[#94A3B8]">{t.coverageGapOverlay}</div>
              <div className="space-y-1 text-[10px] text-[#CBD5E1]">
                <div className="flex items-center gap-2">
                  <span className="gap-hatch-critical inline-block h-3 w-5 shrink-0 rounded-sm border border-[#00E5FF]" />
                  <span>{t.gapCritical}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-5 shrink-0 rounded-sm border border-[#A855F7]/70 bg-[#A855F7]/25" />
                  <span>{t.gapModerate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-3 w-5 shrink-0 rounded-sm border border-[#10B981]/70 bg-[#10B981]/25" />
                  <span>{t.gapAdequate}</span>
                </div>
              </div>
            </div>
          )}

          {layers.displacement && (
            <div className="border-t border-[#233047] pt-2">
              <div className="mb-1 text-[10px] text-[#94A3B8]">{t.displacementNodes}</div>
              <div className="flex items-center gap-2 text-[10px] text-[#CBD5E1]">
                <span className="inline-block h-3 w-3 shrink-0 rounded-full border border-[#FACC15] bg-[#FACC15]/20" />
                <span>{t.idpFlowHint}</span>
              </div>
            </div>
          )}

          {layers.healthFacilities && (
            <div className="border-t border-[#233047] pt-2">
              <div className="mb-1 text-[10px] text-[#94A3B8]">{t.healthFacilities}</div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-[#CBD5E1]">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#10B981]" />
                  {t.facFunctional}
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#FACC15]" />
                  {t.facPartial}
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#FB7185]" />
                  {t.facNonFunctional}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

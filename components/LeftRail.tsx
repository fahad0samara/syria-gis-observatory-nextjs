'use client';

import React from 'react';
import {
  Bell,
  Layers,
  ListOrdered,
  X,
  AlertTriangle,
  Activity,
  Map as MapIcon,
  Grid2x2,
  Navigation,
} from 'lucide-react';
import SeverityGauge from './SeverityGauge';
import type { MapLayersState } from './SyriaMap';
import type { GovernorateCode } from '@/lib/syria-geo';
import {
  GAP_COLORS,
  SEVERITY_COLORS,
  formatCompact,
  getGapLevel,
  getMetricsForSector,
  getSeverityBand,
  type CoreSectorId,
  type GovernorateSnapshot,
  type SectorId,
  type SyntheticAlert,
} from '@/lib/syria-data';
import { COPY, type Lang } from '@/lib/i18n';

export type RailTab = 'ranking' | 'alerts';

interface LeftRailProps {
  lang: Lang;
  isOpen: boolean;
  onCloseMobile: () => void;
  sector: SectorId;
  nationalSeverity: number;
  totalPin: number;
  totalTargeted: number;
  totalReached: number;
  coveragePct: number;
  gapPct: number;
  rankedGovs: GovernorateSnapshot[];
  selectedGov: GovernorateCode | null;
  hoveredGov: GovernorateCode | null;
  layers: MapLayersState;
  alerts: SyntheticAlert[];
  activeTab: RailTab;
  onTabChange: (tab: RailTab) => void;
  onToggleLayer: (key: keyof MapLayersState) => void;
  onSelectGov: (code: GovernorateCode) => void;
  onHoverGov: (code: GovernorateCode | null) => void;
  onSelectAlert: (gov: GovernorateCode, sector: CoreSectorId) => void;
  bottomOffset: boolean;
}

export default function LeftRail({
  lang,
  isOpen,
  onCloseMobile,
  sector,
  nationalSeverity,
  totalPin,
  totalTargeted,
  totalReached,
  coveragePct,
  gapPct,
  rankedGovs,
  selectedGov,
  hoveredGov,
  layers,
  alerts,
  activeTab,
  onTabChange,
  onToggleLayer,
  onSelectGov,
  onHoverGov,
  onSelectAlert,
  bottomOffset,
}: LeftRailProps) {
  const t = COPY[lang];
  const gapLevel = getGapLevel(coveragePct);

  const layerItems: {
    key: keyof MapLayersState;
    label: string;
    icon: React.ReactNode;
    accent: string;
  }[] = [
    {
      key: 'severity',
      label: t.layerSeverity,
      icon: <MapIcon className="h-3.5 w-3.5" />,
      accent: '#FB923C',
    },
    {
      key: 'gapOverlay',
      label: t.layerGap,
      icon: <Grid2x2 className="h-3.5 w-3.5" />,
      accent: '#00E5FF',
    },
    {
      key: 'displacement',
      label: t.layerDisplacement,
      icon: <Navigation className="h-3.5 w-3.5" />,
      accent: '#FACC15',
    },
    {
      key: 'healthFacilities',
      label: t.layerHealth,
      icon: <Activity className="h-3.5 w-3.5" />,
      accent: '#10B981',
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/55 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label={t.mapControls.openRail}
        className={`hud-glass fixed start-0 top-[57px] z-30 flex w-[320px] max-w-[88vw] flex-col border-e border-[#233047] transition-transform duration-200 ease-out lg:start-3 lg:top-[116px] lg:rounded-xl ${
          bottomOffset ? 'bottom-0 lg:bottom-[214px]' : 'bottom-0 lg:bottom-[64px]'
        } ${
          isOpen
            ? 'translate-x-0'
            : lang === 'ar'
            ? 'translate-x-full lg:translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile header inside drawer */}
        <div className="flex items-center justify-between border-b border-[#233047] px-3.5 py-2.5 lg:hidden">
          <span className="text-xs font-semibold text-[#F1F5F9]">{t.mapControls.openRail}</span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t.mapControls.closeRail}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#233047] text-[#94A3B8] hover:text-[#F1F5F9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="hud-scroll flex flex-1 flex-col gap-3.5 overflow-y-auto p-3.5">
          {/* National Severity Gauge */}
          <div className="border-b border-[#233047] pb-3">
            <SeverityGauge
              value={nationalSeverity}
              lang={lang}
              label={`${t.nationalSeverity} · ${t.sectors[sector]}`}
            />
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-[#233047] bg-[#070B12]/65 p-2.5">
              <div className="text-[11px] text-[#94A3B8]">{t.peopleInNeed}</div>
              <div className="mt-1 font-mono text-lg font-bold leading-none tabular-nums text-[#F1F5F9]">
                {formatCompact(totalPin, lang)}
              </div>
            </div>
            <div className="rounded-lg border border-[#233047] bg-[#070B12]/65 p-2.5">
              <div className="text-[11px] text-[#94A3B8]">{t.coverageGap}</div>
              <div
                className="mt-1 font-mono text-lg font-bold leading-none tabular-nums"
                style={{ color: GAP_COLORS[gapLevel] }}
              >
                {gapPct}%
              </div>
            </div>
          </div>

          {/* Reached vs Targeted Progress Bar */}
          <div className="rounded-lg border border-[#233047] bg-[#070B12]/65 p-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#94A3B8]">{t.reachedVsTargeted}</span>
              <span
                className="font-mono font-semibold tabular-nums"
                style={{ color: GAP_COLORS[gapLevel] }}
              >
                {coveragePct}%
              </span>
            </div>
            <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-[#1E293B]">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${coveragePct}%`,
                  backgroundColor: gapLevel === 'adequate' ? '#10B981' : gapLevel === 'moderate' ? '#A855F7' : '#38BDF8',
                }}
              />
              <div
                className={`h-full flex-1 ${
                  gapLevel === 'critical' ? 'gap-hatch-critical' : ''
                }`}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#94A3B8]">
              <span>
                {t.reached}: <strong className="text-[#F1F5F9]">{formatCompact(totalReached, lang)}</strong>
              </span>
              <span>
                {t.targeted}: <strong className="text-[#F1F5F9]">{formatCompact(totalTargeted, lang)}</strong>
              </span>
            </div>
          </div>

          {/* Layer Toggles */}
          <div className="border-t border-[#233047] pt-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#F1F5F9]">
              <Layers className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>{t.activeLayers}</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {layerItems.map((item) => {
                const active = layers[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => onToggleLayer(item.key)}
                    className={`flex min-h-[34px] items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-start text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                      active
                        ? 'border-[#38BDF8]/55 bg-[#38BDF8]/10 text-[#F1F5F9]'
                        : 'border-[#233047] bg-[#070B12]/40 text-[#94A3B8] hover:border-[#334666] hover:text-[#CBD5E1]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span style={{ color: active ? item.accent : '#64748B' }}>{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                        active ? 'bg-[#38BDF8]' : 'bg-[#1E293B]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
                          active
                            ? lang === 'ar'
                              ? '-translate-x-3.5'
                              : 'translate-x-3.5'
                            : lang === 'ar'
                            ? '-translate-x-0.5'
                            : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ranking / Alerts Sub-Tabs */}
          <div className="flex flex-col border-t border-[#233047] pt-3">
            <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-lg bg-[#070B12]/80 p-1">
              <button
                type="button"
                onClick={() => onTabChange('ranking')}
                className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'ranking'
                    ? 'bg-[#1E293B] text-[#F1F5F9]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.rankingTab}</span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('alerts')}
                className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'alerts'
                    ? 'bg-[#1E293B] text-[#F1F5F9]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <Bell className="h-3.5 w-3.5 shrink-0" />
                <span>{t.alertsTab}</span>
                <span className="font-mono text-[10px] tabular-nums text-[#FB7185]">
                  ({alerts.length})
                </span>
              </button>
            </div>

            {activeTab === 'ranking' ? (
              rankedGovs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#233047] p-4 text-center text-xs text-[#94A3B8]">
                  {t.noGovMatch}
                </div>
              ) : (
                <div className="space-y-1">
                  {rankedGovs.map((gov, idx) => {
                    const m = getMetricsForSector(gov, sector);
                    const band = getSeverityBand(m.severity);
                    const gapLvl = getGapLevel(m.coveragePct);
                    const isSelected = selectedGov === gov.code;
                    const isHovered = hoveredGov === gov.code;
                    return (
                      <button
                        key={gov.code}
                        type="button"
                        onClick={() => onSelectGov(gov.code)}
                        onMouseEnter={() => onHoverGov(gov.code)}
                        onMouseLeave={() => onHoverGov(null)}
                        className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-start transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                          isSelected
                            ? 'border-[#38BDF8] bg-[#38BDF8]/12'
                            : isHovered
                            ? 'border-[#38BDF8]/45 bg-[#1E293B]/60'
                            : 'border-transparent bg-[#070B12]/40 hover:bg-[#1E293B]/45'
                        }`}
                      >
                        <span className="w-4 shrink-0 font-mono text-[10px] tabular-nums text-[#64748B]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-xs font-medium text-[#F1F5F9]">
                              {lang === 'ar' ? gov.nameAr : gov.nameEn}
                            </span>
                            <span
                              className="shrink-0 font-mono text-[11px] font-semibold tabular-nums"
                              style={{ color: SEVERITY_COLORS[band] }}
                            >
                              {m.severity.toFixed(1)}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#1E293B]">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${(m.severity / 5) * 100}%`,
                                  backgroundColor: SEVERITY_COLORS[band],
                                }}
                              />
                            </div>
                            <span
                              className="shrink-0 font-mono text-[10px] tabular-nums"
                              style={{ color: GAP_COLORS[gapLvl] }}
                            >
                              {m.coveragePct}%
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : alerts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#233047] p-4 text-center text-xs text-[#94A3B8]">
                {t.noAlertsForFilter}
              </div>
            ) : (
              <div className="space-y-2">
                {alerts.map((al) => {
                  const isCrit = al.level === 'critical';
                  return (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => onSelectAlert(al.gov, al.sector)}
                      className="w-full rounded-lg border border-[#233047] bg-[#070B12]/55 p-2.5 text-start transition-colors hover:border-[#38BDF8]"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span
                          className={`flex items-center gap-1 font-medium ${
                            isCrit ? 'text-[#FB7185]' : 'text-[#FACC15]'
                          }`}
                        >
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>{al.gov}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.sectors[al.sector]}</span>
                        </span>
                        <span className="font-mono text-[#64748B]">
                          {lang === 'ar' ? al.dateAr : al.dateEn}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-medium text-[#F1F5F9]">
                        {lang === 'ar' ? al.titleAr : al.titleEn}
                      </div>
                      <div className="mt-1 text-[11px] leading-snug text-[#94A3B8]">
                        {lang === 'ar' ? al.summaryAr : al.summaryEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

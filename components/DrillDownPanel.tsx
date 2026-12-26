'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Building2,
  Handshake,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import {
  CORE_SECTORS,
  GAP_COLORS,
  QUARTERS,
  SEVERITY_COLORS,
  SNAPSHOTS_BY_QUARTER,
  formatCompact,
  getGapLevel,
  getSeverityBand,
  type CoreSectorId,
  type GovernorateSnapshot,
  type QuarterId,
  type SectorId,
} from '@/lib/syria-data';
import { COPY, type Lang } from '@/lib/i18n';

interface DrillDownPanelProps {
  lang: Lang;
  gov: GovernorateSnapshot | null;
  quarter: QuarterId;
  activeSector: SectorId;
  onSelectSector: (sector: SectorId) => void;
  onSelectQuarter: (quarter: QuarterId) => void;
  onStepGov: (dir: -1 | 1) => void;
  onClose: () => void;
}

export default function DrillDownPanel({
  lang,
  gov,
  quarter,
  activeSector,
  onSelectSector,
  onSelectQuarter,
  onStepGov,
  onClose,
}: DrillDownPanelProps) {
  const t = COPY[lang];

  return (
    <AnimatePresence>
      {gov && (
        <motion.aside
          key={gov.code}
          initial={{ opacity: 0, x: lang === 'ar' ? -28 : 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: lang === 'ar' ? -28 : 28 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          aria-label={lang === 'ar' ? gov.nameAr : gov.nameEn}
          className="hud-glass-strong hud-scroll fixed inset-y-0 end-0 top-[57px] z-40 flex w-full max-w-[360px] flex-col overflow-y-auto border-s border-[#233047] shadow-2xl lg:top-[105px] lg:bottom-0"
        >
          {/* Sticky header */}
          <div className="sticky top-0 z-10 border-b border-[#233047] bg-[#0B111D]/95 p-4 backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
                  <span className="font-mono tabular-nums text-[#38BDF8]">{gov.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'ar' ? gov.regionAr : gov.regionEn}</span>
                </div>
                <h2 className="mt-0.5 truncate text-lg font-semibold text-[#F1F5F9]">
                  {lang === 'ar' ? gov.nameAr : gov.nameEn}
                </h2>
                <div className="text-xs text-[#94A3B8]">
                  {lang === 'ar' ? gov.nameEn : gov.nameAr}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onStepGov(-1)}
                  title={t.drillDown.prevGov}
                  aria-label={t.drillDown.prevGov}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#233047] text-[#94A3B8] transition-colors hover:border-[#38BDF8] hover:text-[#F1F5F9]"
                >
                  {lang === 'ar' ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronLeft className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onStepGov(1)}
                  title={t.drillDown.nextGov}
                  aria-label={t.drillDown.nextGov}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#233047] text-[#94A3B8] transition-colors hover:border-[#38BDF8] hover:text-[#F1F5F9]"
                >
                  {lang === 'ar' ? (
                    <ChevronLeft className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  title={t.drillDown.close}
                  aria-label={t.drillDown.close}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#233047] text-[#94A3B8] transition-colors hover:border-[#FB7185] hover:text-[#FB7185]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Severity & Gap Summary Bar */}
            {(() => {
              const band = getSeverityBand(gov.overallSeverity);
              const gapLevel = getGapLevel(gov.coveragePct);
              return (
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#233047] pt-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-sm font-bold tabular-nums text-[#070B12]"
                      style={{ backgroundColor: SEVERITY_COLORS[band] }}
                    >
                      {gov.overallSeverity.toFixed(1)}
                    </span>
                    <span className="text-xs font-medium text-[#F1F5F9]">
                      {t.severityBands[band]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[#94A3B8]">{t.coverage}:</span>
                    <span
                      className="font-mono font-semibold tabular-nums"
                      style={{ color: GAP_COLORS[gapLevel] }}
                    >
                      {gov.coveragePct}%
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="space-y-5 p-4 pb-8">
            {/* Core Indicators */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-[#233047] bg-[#070B12]/60 p-2.5">
                <div className="text-[10px] text-[#94A3B8]">{t.drillDown.population}</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F1F5F9]">
                  {formatCompact(gov.population, lang)}
                </div>
              </div>
              <div className="rounded-lg border border-[#233047] bg-[#070B12]/60 p-2.5">
                <div className="text-[10px] text-[#94A3B8]">{t.drillDown.pin}</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F87171]">
                  {formatCompact(gov.totalPin, lang)}
                </div>
              </div>
              <div className="rounded-lg border border-[#233047] bg-[#070B12]/60 p-2.5">
                <div className="text-[10px] text-[#94A3B8]">{t.drillDown.idps}</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#FACC15]">
                  {formatCompact(gov.idps, lang)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-y border-[#233047] py-2.5 text-xs">
              <div className="flex items-center gap-1.5 text-[#CBD5E1]">
                <Handshake className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{t.drillDown.partners}:</span>
                <span className="font-mono font-semibold tabular-nums text-[#F1F5F9]">
                  {gov.activePartners}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[#CBD5E1]">
                <Building2 className="h-3.5 w-3.5 text-[#10B981]" />
                <span className="font-mono font-semibold tabular-nums text-[#F1F5F9]">
                  {gov.functionalFacilities}/{gov.totalFacilities}
                </span>
              </div>
            </div>

            {/* Quarterly Severity Trend (clickable!) */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F1F5F9]">{t.drillDown.trendTitle}</span>
                <span className="font-mono text-[10px] text-[#64748B]">1.0–5.0</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {QUARTERS.map((q) => {
                  const snap = SNAPSHOTS_BY_QUARTER[q.id].find((g) => g.code === gov.code);
                  const sev = snap?.overallSeverity ?? gov.overallSeverity;
                  const band = getSeverityBand(sev);
                  const isCurrent = q.id === quarter;
                  const heightPct = Math.round((sev / 5) * 100);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onSelectQuarter(q.id)}
                      className={`group flex flex-col items-center rounded-lg border px-1.5 py-2 transition-colors ${
                        isCurrent
                          ? 'border-[#38BDF8] bg-[#38BDF8]/10'
                          : 'border-[#233047] bg-[#070B12]/40 hover:border-[#38BDF8]/50'
                      }`}
                    >
                      <div className="flex h-12 w-full items-end justify-center">
                        <div
                          className="w-5 rounded-t-sm transition-all duration-300"
                          style={{
                            height: `${heightPct}%`,
                            backgroundColor: SEVERITY_COLORS[band],
                            opacity: isCurrent ? 1 : 0.72,
                          }}
                        />
                      </div>
                      <span className="mt-1.5 font-mono text-[11px] font-semibold tabular-nums text-[#F1F5F9]">
                        {sev.toFixed(1)}
                      </span>
                      <span className="font-mono text-[9px] text-[#94A3B8]">{q.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Per-Sector Targeted vs Reached vs Unmet Breakdown */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F1F5F9]">{t.drillDown.sectorBreakdown}</span>
              </div>
              <div className="mb-2.5 flex items-center justify-between text-[10px] text-[#94A3B8]">
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-sm bg-[#10B981]" />
                    {t.reached}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-sm bg-[#00E5FF]" />
                    {t.unmet}
                  </span>
                </span>
                <span>{t.drillDown.clickTip}</span>
              </div>

              <div className="space-y-2">
                {CORE_SECTORS.map((sec: CoreSectorId) => {
                  const m = gov.sectors[sec];
                  const gapLevel = getGapLevel(m.coveragePct);
                  const isActive = activeSector === sec;
                  const sevBand = getSeverityBand(m.severity);
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onSelectSector(isActive ? 'all' : sec)}
                      className={`w-full rounded-lg border p-2 text-start transition-colors ${
                        isActive
                          ? 'border-[#38BDF8] bg-[#38BDF8]/10'
                          : 'border-[#233047] bg-[#070B12]/45 hover:border-[#38BDF8]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#F1F5F9]">{t.sectors[sec]}</span>
                        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                          <span style={{ color: SEVERITY_COLORS[sevBand] }}>
                            {m.severity.toFixed(1)}
                          </span>
                          <span aria-hidden="true" className="text-[#475569]">
                            ·
                          </span>
                          <span style={{ color: GAP_COLORS[gapLevel] }}>{m.coveragePct}%</span>
                        </div>
                      </div>
                      {/* Stacked bar: Reached vs Unmet */}
                      <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-[#1E293B]">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${m.coveragePct}%`,
                            backgroundColor:
                              gapLevel === 'adequate'
                                ? '#10B981'
                                : gapLevel === 'moderate'
                                ? '#A855F7'
                                : '#10B981',
                          }}
                        />
                        <div
                          className={`h-full flex-1 ${
                            gapLevel === 'critical' ? 'gap-hatch-critical' : 'bg-[#334155]/70'
                          }`}
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#94A3B8]">
                        <span>
                          {t.reached}: {formatCompact(m.reached, lang)}
                        </span>
                        <span>
                          {t.targeted}: {formatCompact(m.targeted, lang)}
                        </span>
                        <span className="text-[#CBD5E1]">
                          {t.unmet}: {formatCompact(m.unmet, lang)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Synthetic Situation Notes */}
            <div className="rounded-lg border border-[#233047] bg-[#070B12]/60 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#F1F5F9]">
                <FileText className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{t.drillDown.notesTitle}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#CBD5E1]">
                {lang === 'ar' ? gov.noteAr : gov.noteEn}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#FACC15]">
                <AlertTriangle className="h-3 w-3 shrink-0" />
                <span>{t.syntheticBanner}</span>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

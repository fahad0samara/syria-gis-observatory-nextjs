'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ArrowUpDown, Grid2x2 } from 'lucide-react';
import type { GovernorateCode } from '@/lib/syria-geo';
import {
  CORE_SECTORS,
  GAP_COLORS,
  SEVERITY_COLORS,
  getGapLevel,
  getSeverityBand,
  type CoreSectorId,
  type GovernorateSnapshot,
  type SectorId,
} from '@/lib/syria-data';
import { COPY, type Lang } from '@/lib/i18n';

export type MatrixSortKey = 'severity' | 'gap' | 'coverage' | 'pin' | 'name';

interface CoverageMatrixProps {
  lang: Lang;
  governorates: GovernorateSnapshot[];
  selectedGov: GovernorateCode | null;
  selectedSector: SectorId;
  expanded: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onToggleExpanded: () => void;
  onSelectCell: (gov: GovernorateCode, sector: CoreSectorId) => void;
  onSelectGov: (gov: GovernorateCode) => void;
  onHoverGov: (gov: GovernorateCode | null) => void;
  rightOffset: boolean;
}

export default function CoverageMatrix({
  lang,
  governorates,
  selectedGov,
  selectedSector,
  expanded,
  open,
  onToggleOpen,
  onToggleExpanded,
  onSelectCell,
  onSelectGov,
  onHoverGov,
  rightOffset,
}: CoverageMatrixProps) {
  const t = COPY[lang];
  const [sortKey, setSortKey] = useState<MatrixSortKey>('gap');

  const sortedGovs = useMemo(() => {
    const arr = [...governorates];
    arr.sort((a, b) => {
      if (sortKey === 'severity') return b.overallSeverity - a.overallSeverity;
      if (sortKey === 'gap') return b.gapPct - a.gapPct;
      if (sortKey === 'coverage') return a.coveragePct - b.coveragePct;
      if (sortKey === 'pin') return b.totalPin - a.totalPin;
      return lang === 'ar'
        ? a.nameAr.localeCompare(b.nameAr, 'ar')
        : a.nameEn.localeCompare(b.nameEn, 'en');
    });
    return arr;
  }, [governorates, sortKey, lang]);

  const sortOptions: { key: MatrixSortKey; label: string }[] = [
    { key: 'gap', label: t.sortGap },
    { key: 'severity', label: t.sortSeverity },
    { key: 'coverage', label: t.sortCoverage },
    { key: 'pin', label: t.sortPin },
    { key: 'name', label: t.sortName },
  ];

  return (
    <section
      aria-label={t.matrixTitle}
      className={`hud-glass-strong fixed bottom-0 start-0 flex flex-col border-t border-[#233047] transition-all duration-200 lg:start-3 lg:bottom-3 lg:rounded-xl lg:border ${
        expanded ? 'z-[35]' : 'z-30'
      } ${
        rightOffset ? 'end-0 lg:end-[372px]' : 'end-0 lg:end-3'
      }`}
      style={{
        height: !open ? '44px' : expanded ? 'min(480px, 64vh)' : '192px',
      }}
    >
      {/* Matrix Header Toolbar */}
      <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-[#233047] px-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Grid2x2 className="h-4 w-4 shrink-0 text-[#00E5FF]" />
          <h2 className="truncate text-xs font-semibold text-[#F1F5F9] sm:text-sm">
            {t.matrixTitle}
          </h2>
          <span className="hidden truncate text-[11px] text-[#94A3B8] md:inline">
            {t.matrixSubtitle}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Sort Controls */}
          {open && (
            <div className="hidden items-center gap-1 rounded-lg bg-[#070B12]/70 p-0.5 sm:flex">
              <span className="flex items-center gap-1 px-1.5 text-[10px] text-[#64748B]">
                <ArrowUpDown className="h-3 w-3" />
                {t.sortBy}
              </span>
              {sortOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSortKey(opt.key)}
                  className={`whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                    sortKey === opt.key
                      ? 'bg-[#1E293B] text-[#38BDF8]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {open && (
            <button
              type="button"
              onClick={onToggleExpanded}
              className="hidden whitespace-nowrap rounded-md border border-[#233047] px-2 py-1 text-[10px] font-medium text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F1F5F9] sm:inline-flex"
            >
              {expanded ? t.collapseMatrix : t.expandMatrix}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={open ? t.collapseMatrix : t.expandMatrix}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#233047] text-[#94A3B8] transition-colors hover:border-[#38BDF8] hover:text-[#F1F5F9]"
          >
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scrollable Data Grid */}
      {open && (
        <div className="hud-scroll flex-1 overflow-auto">
          {sortedGovs.length === 0 ? (
            <div className="flex h-full items-center justify-center p-4 text-xs text-[#94A3B8]">
              {t.noGovMatch}
            </div>
          ) : (
            <table className="w-full min-w-[700px] border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-[#0B111D]/98">
                <tr className="border-b border-[#233047]">
                  <th className="sticky start-0 z-20 min-w-[168px] bg-[#0B111D] px-3 py-2 text-start text-[11px] font-semibold text-[#94A3B8]">
                    {t.governorateCol}
                  </th>
                  <th className="w-[62px] px-2 py-2 text-center text-[11px] font-semibold text-[#94A3B8]">
                    {t.sortSeverity}
                  </th>
                  {CORE_SECTORS.map((sec) => {
                    const isColActive = selectedSector === sec;
                    return (
                      <th
                        key={sec}
                        className={`px-2 py-2 text-center text-[11px] font-semibold whitespace-nowrap ${
                          isColActive ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {t.sectors[sec]}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedGovs.map((gov) => {
                  const isRowSelected = selectedGov === gov.code;
                  const band = getSeverityBand(gov.overallSeverity);
                  return (
                    <tr
                      key={gov.code}
                      onMouseEnter={() => onHoverGov(gov.code)}
                      onMouseLeave={() => onHoverGov(null)}
                      className={`border-b border-[#233047]/60 transition-colors ${
                        isRowSelected ? 'bg-[#38BDF8]/10' : 'hover:bg-[#1E293B]/35'
                      }`}
                    >
                      <td
                        className={`sticky start-0 z-10 px-3 py-1.5 text-start ${
                          isRowSelected ? 'bg-[#122238]' : 'bg-[#0B111D]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectGov(gov.code)}
                          className="flex w-full items-center gap-2 text-start hover:text-[#38BDF8]"
                        >
                          <span className="font-mono text-[10px] tabular-nums text-[#64748B]">
                            {gov.code}
                          </span>
                          <span className="truncate font-medium text-[#F1F5F9]">
                            {lang === 'ar' ? gov.nameAr : gov.nameEn}
                          </span>
                        </button>
                      </td>
                      <td className="px-2 py-1.5 text-center">
                        <span
                          className="font-mono text-[11px] font-semibold tabular-nums"
                          style={{ color: SEVERITY_COLORS[band] }}
                        >
                          {gov.overallSeverity.toFixed(1)}
                        </span>
                      </td>
                      {CORE_SECTORS.map((sec) => {
                        const m = gov.sectors[sec];
                        const gapLvl = getGapLevel(m.coveragePct);
                        const isSelectedCell = isRowSelected && selectedSector === sec;
                        const cellBg =
                          gapLvl === 'critical'
                            ? 'gap-hatch-critical border-[#00E5FF]/50'
                            : gapLvl === 'moderate'
                            ? 'bg-[#A855F7]/20 border-[#A855F7]/35'
                            : 'bg-[#10B981]/20 border-[#10B981]/35';

                        return (
                          <td key={sec} className="p-1 text-center">
                            <button
                              type="button"
                              onClick={() => onSelectCell(gov.code, sec)}
                              title={`${lang === 'ar' ? gov.nameAr : gov.nameEn} · ${
                                t.sectors[sec]
                              }: ${m.coveragePct}% (${t.coverageGap} ${m.gapPct}%)`}
                              className={`flex h-7 w-full items-center justify-center rounded-md border font-mono text-[11px] font-semibold tabular-nums transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${cellBg} ${
                                isSelectedCell
                                  ? 'ring-2 ring-[#F8FAFC] ring-offset-1 ring-offset-[#0B111D]'
                                  : ''
                              }`}
                              style={{ color: GAP_COLORS[gapLvl] }}
                            >
                              {m.coveragePct}%
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}

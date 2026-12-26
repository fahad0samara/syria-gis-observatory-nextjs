'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Compass,
  Globe,
  Menu,
  RotateCcw,
  Search,
} from 'lucide-react';
import SyriaMap, { type MapLayersState } from './SyriaMap';
import LeftRail, { type RailTab } from './LeftRail';
import DrillDownPanel from './DrillDownPanel';
import CoverageMatrix from './CoverageMatrix';
import type { GovernorateCode } from '@/lib/syria-geo';
import {
  CORE_SECTORS,
  QUARTERS,
  SNAPSHOTS_BY_QUARTER,
  SYNTHETIC_ALERTS,
  getMetricsForSector,
  type CoreSectorId,
  type QuarterId,
  type SectorId,
} from '@/lib/syria-data';
import { COPY, type Lang } from '@/lib/i18n';

type SeverityFilter = 'all' | 'critical' | 'severe' | 'moderate';

export default function ObservatoryApp() {
  const [lang, setLang] = useState<Lang>('en');
  const [quarter, setQuarter] = useState<QuarterId>('2026-Q2');
  const [sector, setSector] = useState<SectorId>('all');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedGov, setSelectedGov] = useState<GovernorateCode | null>(null);
  const [hoveredGov, setHoveredGov] = useState<GovernorateCode | null>(null);

  const [layers, setLayers] = useState<MapLayersState>({
    severity: true,
    gapOverlay: true,
    displacement: true,
    healthFacilities: true,
  });

  const [railTab, setRailTab] = useState<RailTab>('ranking');
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [matrixOpen, setMatrixOpen] = useState(true);
  const [matrixExpanded, setMatrixExpanded] = useState(false);

  const t = COPY[lang];
  const quarterMeta = useMemo(
    () => QUARTERS.find((q) => q.id === quarter) ?? QUARTERS[3],
    [quarter]
  );

  // Sync document dir & lang for true RTL flipping
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Keyboard accessibility: Escape closes drill-down, Alt+L toggles language
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedGov) setSelectedGov(null);
        if (mobileRailOpen) setMobileRailOpen(false);
      }
      if (e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedGov, mobileRailOpen]);

  const allGovs = SNAPSHOTS_BY_QUARTER[quarter];

  const filteredGovs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGovs.filter((gov) => {
      const m = getMetricsForSector(gov, sector);
      if (severityFilter === 'critical' && m.severity < 4.0) return false;
      if (severityFilter === 'severe' && (m.severity < 3.0 || m.severity >= 4.0)) return false;
      if (severityFilter === 'moderate' && m.severity >= 3.0) return false;
      if (q) {
        const hay = `${gov.nameEn} ${gov.nameAr} ${gov.code} ${gov.regionEn} ${gov.regionAr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allGovs, sector, severityFilter, searchQuery]);

  const matchedCodes = useMemo(
    () => new Set<GovernorateCode>(filteredGovs.map((g) => g.code)),
    [filteredGovs]
  );

  const rankedGovs = useMemo(() => {
    return [...filteredGovs].sort((a, b) => {
      const ma = getMetricsForSector(a, sector);
      const mb = getMetricsForSector(b, sector);
      return mb.severity - ma.severity;
    });
  }, [filteredGovs, sector]);

  // Consistent aggregated KPIs over filtered governorates
  const kpis = useMemo(() => {
    const pool = filteredGovs.length > 0 ? filteredGovs : [];
    if (pool.length === 0) {
      return {
        nationalSeverity: 0,
        totalPin: 0,
        totalTargeted: 0,
        totalReached: 0,
        coveragePct: 0,
        gapPct: 0,
      };
    }
    let weightedSev = 0;
    let totalPin = 0;
    let totalTargeted = 0;
    let totalReached = 0;
    for (const g of pool) {
      const m = getMetricsForSector(g, sector);
      weightedSev += m.severity * m.pin;
      totalPin += m.pin;
      totalTargeted += m.targeted;
      totalReached += m.reached;
    }
    const nationalSeverity = totalPin > 0 ? weightedSev / totalPin : 0;
    const coveragePct = totalTargeted > 0 ? Math.round((totalReached / totalTargeted) * 100) : 0;
    return {
      nationalSeverity,
      totalPin,
      totalTargeted,
      totalReached,
      coveragePct,
      gapPct: totalTargeted > 0 ? 100 - coveragePct : 0,
    };
  }, [filteredGovs, sector]);

  const quarterAlerts = useMemo(() => {
    return SYNTHETIC_ALERTS.filter((al) => {
      if (al.quarter !== quarter) return false;
      if (sector !== 'all' && al.sector !== sector) return false;
      return true;
    });
  }, [quarter, sector]);

  const selectedGovData = useMemo(
    () => (selectedGov ? allGovs.find((g) => g.code === selectedGov) ?? null : null),
    [allGovs, selectedGov]
  );

  const handleToggleLayer = (key: keyof MapLayersState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectCell = (gov: GovernorateCode, sec: CoreSectorId) => {
    setSelectedGov(gov);
    setSector(sec);
  };

  const handleSelectAlert = (gov: GovernorateCode, sec: CoreSectorId) => {
    setSelectedGov(gov);
    setSector(sec);
    setMobileRailOpen(false);
  };

  const handleStepGov = (dir: -1 | 1) => {
    const list = rankedGovs.length > 0 ? rankedGovs : allGovs;
    if (!selectedGov || list.length === 0) return;
    const idx = list.findIndex((g) => g.code === selectedGov);
    const nextIdx = idx === -1 ? 0 : (idx + dir + list.length) % list.length;
    setSelectedGov(list[nextIdx].code);
  };

  const handleResetFilters = () => {
    setSector('all');
    setSeverityFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilter = sector !== 'all' || severityFilter !== 'all' || searchQuery.trim() !== '';
  const allSectorTabs: SectorId[] = ['all', ...CORE_SECTORS];

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#070B12] text-[#F1F5F9]">
      {/* Top Command Bar */}
      <header className="hud-glass-strong z-40 flex h-[57px] shrink-0 items-center justify-between gap-3 border-b border-[#233047] px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Mobile rail toggle */}
          <button
            type="button"
            onClick={() => setMobileRailOpen((o) => !o)}
            aria-label={t.mapControls.openRail}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#233047] text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F1F5F9] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Compass className="hidden h-5 w-5 shrink-0 text-[#38BDF8] sm:block" />

          <div className="flex min-w-0 items-center gap-2.5">
            <h1 className="truncate whitespace-nowrap text-sm font-semibold tracking-tight text-[#F1F5F9] sm:text-base">
              {t.appTitle}
            </h1>
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#FACC15]/45 bg-[#FACC15]/12 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-[#FDE047] sm:text-[11px]"
              role="note"
            >
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span className="hidden xl:inline">{t.syntheticBanner}</span>
              <span className="xl:hidden">{t.syntheticShort}</span>
            </span>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Quarter / Snapshot Selector */}
          <div className="hidden items-center gap-1 rounded-lg border border-[#233047] bg-[#070B12]/75 p-0.5 md:flex">
            {QUARTERS.map((q) => {
              const active = q.id === quarter;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setQuarter(q.id)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-[#38BDF8] text-[#070B12] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {lang === 'ar' ? q.labelAr : q.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Mobile quarter dropdown */}
          <select
            value={quarter}
            onChange={(e) => setQuarter(e.target.value as QuarterId)}
            aria-label={t.snapshot}
            className="h-8 rounded-lg border border-[#233047] bg-[#070B12] px-2 font-mono text-[11px] text-[#F1F5F9] outline-none focus:border-[#38BDF8] md:hidden"
          >
            {QUARTERS.map((q) => (
              <option key={q.id} value={q.id}>
                {lang === 'ar' ? q.labelAr : q.shortLabel}
              </option>
            ))}
          </select>

          {/* Snapshot Date */}
          <div className="hidden items-center gap-1.5 text-[11px] whitespace-nowrap text-[#94A3B8] 2xl:flex">
            <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>{t.snapshot}:</span>
            <span className="font-mono tabular-nums text-[#E2E8F0]">
              {lang === 'ar' ? quarterMeta.snapshotDateAr : quarterMeta.snapshotDateEn}
            </span>
          </div>

          {/* Quick Alerts Shortcut */}
          <button
            type="button"
            onClick={() => {
              setRailTab('alerts');
              setMobileRailOpen(true);
            }}
            aria-label={`${t.viewAlerts} (${quarterAlerts.length})`}
            className={`relative flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
              railTab === 'alerts'
                ? 'border-[#FB7185]/60 bg-[#FB7185]/12 text-[#FDA4AF]'
                : 'border-[#233047] bg-[#070B12]/70 text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F1F5F9]'
            }`}
          >
            <Bell className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.viewAlerts}</span>
            <span className="font-mono text-[11px] tabular-nums text-[#FB7185]">
              {quarterAlerts.length}
            </span>
          </button>

          {/* Bilingual EN / AR RTL Toggle */}
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#38BDF8]/60 bg-[#38BDF8]/14 px-3 text-xs font-semibold whitespace-nowrap text-[#38BDF8] transition-colors hover:bg-[#38BDF8] hover:text-[#070B12] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" />
            <span>{t.languageSwitch}</span>
          </button>
        </div>
      </header>

      {/* Compact Sector & Severity Filter Bar (Desktop + Tablet scroll) */}
      <div className="hud-glass z-30 flex min-h-[48px] shrink-0 items-center justify-between gap-3 border-b border-[#233047] px-3 py-1.5 sm:px-4">
        <div className="hud-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
          {allSectorTabs.map((sec) => {
            const active = sector === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSector(sec)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  active
                    ? 'bg-[#38BDF8] text-[#070B12] font-semibold'
                    : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F1F5F9]'
                }`}
              >
                {t.sectors[sec]}
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div className="relative">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-8 w-[195px] rounded-lg border border-[#233047] bg-[#070B12]/80 ps-8 pe-2.5 text-xs text-[#F1F5F9] placeholder-[#64748B] outline-none transition-colors focus:border-[#38BDF8]"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as SeverityFilter)}
            aria-label={t.severityFilterLabel}
            className="h-8 rounded-lg border border-[#233047] bg-[#070B12]/80 px-2.5 text-xs text-[#F1F5F9] outline-none focus:border-[#38BDF8]"
          >
            <option value="all">{t.allSeverities}</option>
            <option value="critical">{t.criticalFilter}</option>
            <option value="severe">{t.severeFilter}</option>
            <option value="moderate">{t.moderateFilter}</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex h-8 items-center gap-1 rounded-lg border border-[#233047] px-2.5 text-xs text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F1F5F9]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.clearFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Map-First Canvas */}
      <main className="relative min-h-0 flex-1 overflow-hidden">
        <SyriaMap
          lang={lang}
          governorates={allGovs}
          matchedCodes={matchedCodes}
          selectedGov={selectedGov}
          hoveredGov={hoveredGov}
          sector={sector}
          layers={layers}
          onSelectGov={(code) => {
            setSelectedGov(code);
          }}
          onHoverGov={setHoveredGov}
          leftOffset
          rightOffset={Boolean(selectedGovData)}
          bottomOffset={matrixOpen}
        />

        {/* Visible Mobile Synthetic Notice */}
        <div
          className={`pointer-events-none fixed start-3 z-20 rounded-md border border-[#FACC15]/40 bg-[#070B12]/85 px-2 py-1 text-[10px] text-[#FDE047] lg:hidden ${
            matrixOpen ? 'bottom-[200px]' : 'bottom-[54px]'
          }`}
        >
          {t.syntheticBanner}
        </div>

        {/* Left Glass Rail */}
        <LeftRail
          lang={lang}
          isOpen={mobileRailOpen}
          onCloseMobile={() => setMobileRailOpen(false)}
          sector={sector}
          nationalSeverity={kpis.nationalSeverity}
          totalPin={kpis.totalPin}
          totalTargeted={kpis.totalTargeted}
          totalReached={kpis.totalReached}
          coveragePct={kpis.coveragePct}
          gapPct={kpis.gapPct}
          rankedGovs={rankedGovs}
          selectedGov={selectedGov}
          hoveredGov={hoveredGov}
          layers={layers}
          alerts={quarterAlerts}
          activeTab={railTab}
          onTabChange={setRailTab}
          onToggleLayer={handleToggleLayer}
          onSelectGov={(code) => {
            setSelectedGov(code);
            setMobileRailOpen(false);
          }}
          onHoverGov={setHoveredGov}
          onSelectAlert={handleSelectAlert}
          bottomOffset={matrixOpen}
        />

        {/* Right Governorate Drill-Down Panel */}
        <DrillDownPanel
          lang={lang}
          gov={selectedGovData}
          quarter={quarter}
          activeSector={sector}
          onSelectSector={setSector}
          onSelectQuarter={setQuarter}
          onStepGov={handleStepGov}
          onClose={() => setSelectedGov(null)}
        />

        {/* Bottom Coverage-Gap Matrix Drawer */}
        <CoverageMatrix
          lang={lang}
          governorates={filteredGovs}
          selectedGov={selectedGov}
          selectedSector={sector}
          expanded={matrixExpanded}
          open={matrixOpen}
          onToggleOpen={() => setMatrixOpen((o) => !o)}
          onToggleExpanded={() => setMatrixExpanded((e) => !e)}
          onSelectCell={handleSelectCell}
          onSelectGov={setSelectedGov}
          onHoverGov={setHoveredGov}
          rightOffset={Boolean(selectedGovData)}
        />
      </main>
    </div>
  );
}

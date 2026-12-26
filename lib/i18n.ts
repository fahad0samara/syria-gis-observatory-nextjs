import type { SectorId } from './syria-data';

export type Lang = 'en' | 'ar';

export interface Dictionary {
  appTitle: string;
  appSubtitle: string;
  syntheticBanner: string;
  syntheticShort: string;
  snapshot: string;
  languageSwitch: string;
  sectorLabel: string;
  severityFilterLabel: string;
  searchPlaceholder: string;
  clearFilters: string;
  allSeverities: string;
  criticalFilter: string;
  severeFilter: string;
  moderateFilter: string;
  nationalSeverity: string;
  outOf5: string;
  peopleInNeed: string;
  coverageGap: string;
  reachedVsTargeted: string;
  reached: string;
  targeted: string;
  unmet: string;
  coverage: string;
  activeLayers: string;
  layerSeverity: string;
  layerGap: string;
  layerDisplacement: string;
  layerHealth: string;
  rankingTab: string;
  alertsTab: string;
  noAlertsForFilter: string;
  noGovMatch: string;
  matrixTitle: string;
  matrixSubtitle: string;
  sortBy: string;
  sortSeverity: string;
  sortGap: string;
  sortCoverage: string;
  sortPin: string;
  sortName: string;
  expandMatrix: string;
  collapseMatrix: string;
  governorateCol: string;
  legendTitle: string;
  severityScale: string;
  coverageGapOverlay: string;
  gapCritical: string;
  gapModerate: string;
  gapAdequate: string;
  displacementNodes: string;
  idpFlowHint: string;
  healthFacilities: string;
  facFunctional: string;
  facPartial: string;
  facNonFunctional: string;
  severityBands: Record<1 | 2 | 3 | 4 | 5, string>;
  sectors: Record<SectorId, string>;
  drillDown: {
    population: string;
    pin: string;
    idps: string;
    partners: string;
    facilities: string;
    trendTitle: string;
    sectorBreakdown: string;
    notesTitle: string;
    close: string;
    prevGov: string;
    nextGov: string;
    clickTip: string;
  };
  mapControls: {
    zoomIn: string;
    zoomOut: string;
    resetView: string;
    openRail: string;
    closeRail: string;
    pCode: string;
    idpsShort: string;
    partnersShort: string;
    clickToInspect: string;
  };
  footerNote: string;
  viewAlerts: string;
}

export const COPY: Record<Lang, Dictionary> = {
  en: {
    appTitle: 'Syria GIS Needs Observatory',
    appSubtitle: 'Humanitarian Severity & Coverage',
    syntheticBanner: 'Synthetic demo data — not real figures',
    syntheticShort: 'Synthetic Demo',
    snapshot: 'Snapshot',
    languageSwitch: 'عربي',
    sectorLabel: 'Sector',
    severityFilterLabel: 'Severity',
    searchPlaceholder: 'Search governorate or P-code...',
    clearFilters: 'Reset',
    allSeverities: 'All (1–5)',
    criticalFilter: 'Critical (4–5)',
    severeFilter: 'Severe (3–3.9)',
    moderateFilter: 'Low–Mod (<3)',
    nationalSeverity: 'National Severity Index',
    outOf5: '/ 5.0',
    peopleInNeed: 'People in Need',
    coverageGap: 'Coverage Gap',
    reachedVsTargeted: 'Reached vs Targeted',
    reached: 'Reached',
    targeted: 'Targeted',
    unmet: 'Unmet',
    coverage: 'Coverage',
    activeLayers: 'Map Layers',
    layerSeverity: 'Severity Choropleth',
    layerGap: 'Coverage-Gap Overlay',
    layerDisplacement: 'Displacement (IDPs)',
    layerHealth: 'Health Facilities',
    rankingTab: 'Governorate Ranking',
    alertsTab: 'Alerts',
    noAlertsForFilter: 'No synthetic alerts for the selected quarter and sector.',
    noGovMatch: 'No governorates match the active filters.',
    matrixTitle: 'Coverage-Gap Matrix',
    matrixSubtitle: 'Governorates × Sectors · Click any cell to inspect',
    sortBy: 'Sort',
    sortSeverity: 'Severity',
    sortGap: 'Worst Gap',
    sortCoverage: 'Coverage',
    sortPin: 'PiN',
    sortName: 'Name',
    expandMatrix: 'Expand',
    collapseMatrix: 'Collapse',
    governorateCol: 'Governorate',
    legendTitle: 'Map Legend',
    severityScale: 'Severity Index (1–5)',
    coverageGapOverlay: 'Coverage Gaps',
    gapCritical: 'Critical gap (<40%)',
    gapModerate: 'Moderate gap (40–69%)',
    gapAdequate: 'Adequate (≥70%)',
    displacementNodes: 'IDP Concentration',
    idpFlowHint: 'Schematic displacement corridor',
    healthFacilities: 'Health Facilities (Demo)',
    facFunctional: 'Functional',
    facPartial: 'Partially functional',
    facNonFunctional: 'Non-functional',
    severityBands: {
      1: 'Minimal',
      2: 'Stress',
      3: 'Severe',
      4: 'Extreme',
      5: 'Catastrophic',
    },
    sectors: {
      all: 'All Sectors',
      health: 'Health',
      wash: 'WASH',
      food: 'Food Security',
      shelter: 'Shelter',
      protection: 'Protection',
      nutrition: 'Nutrition',
      education: 'Education',
    },
    drillDown: {
      population: 'Population',
      pin: 'People in Need',
      idps: 'IDPs',
      partners: 'Active Partners',
      facilities: 'Health Facilities',
      trendTitle: 'Quarterly Severity Trend',
      sectorBreakdown: 'Per-Sector Targeted vs Reached vs Unmet',
      notesTitle: 'Situation Notes (Synthetic)',
      close: 'Close panel',
      prevGov: 'Previous governorate',
      nextGov: 'Next governorate',
      clickTip: 'Click a sector bar to filter map & matrix',
    },
    mapControls: {
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetView: 'Reset view',
      openRail: 'Overview & Layers',
      closeRail: 'Hide panel',
      pCode: 'P-code',
      idpsShort: 'IDPs',
      partnersShort: 'Partners',
      clickToInspect: 'Click governorate to inspect',
    },
    footerNote: 'Illustrative synthetic dataset for GIS interface demonstration only.',
    viewAlerts: 'Alerts',
  },
  ar: {
    appTitle: 'مرصد احتياجات سوريا الجغرافي',
    appSubtitle: 'الشدة الإنسانية وفجوات التغطية',
    syntheticBanner: 'بيانات تجريبية اصطناعية — ليست أرقاماً حقيقية',
    syntheticShort: 'بيانات تجريبية',
    snapshot: 'لقطة',
    languageSwitch: 'EN',
    sectorLabel: 'القطاع',
    severityFilterLabel: 'الشدة',
    searchPlaceholder: 'ابحث عن محافظة أو رمز...',
    clearFilters: 'إعادة ضبط',
    allSeverities: 'الكل (١–٥)',
    criticalFilter: 'حرج (٤–٥)',
    severeFilter: 'شديد (٣–٣.٩)',
    moderateFilter: 'منخفض–متوسط (<٣)',
    nationalSeverity: 'مؤشر الشدة الوطني',
    outOf5: '/ 5.0',
    peopleInNeed: 'الأشخاص المحتاجون',
    coverageGap: 'فجوة التغطية',
    reachedVsTargeted: 'المُخَاطَبون مقابل المستهدفين',
    reached: 'تم الوصول',
    targeted: 'المستهدفون',
    unmet: 'غير مغطى',
    coverage: 'التغطية',
    activeLayers: 'طبقات الخريطة',
    layerSeverity: 'خريطة الشدة اللونية',
    layerGap: 'طبقة فجوات التغطية',
    layerDisplacement: 'النزوح الداخلي',
    layerHealth: 'المرافق الصحية',
    rankingTab: 'ترتيب المحافظات',
    alertsTab: 'التنبيهات',
    noAlertsForFilter: 'لا توجد تنبيهات تجريبية للربع والقطاع المحددين.',
    noGovMatch: 'لا توجد محافظات تطابق عوامل التصفية الحالية.',
    matrixTitle: 'مصفوفة فجوات التغطية',
    matrixSubtitle: 'المحافظات × القطاعات · انقر على أي خلية للاستعراض',
    sortBy: 'ترتيب',
    sortSeverity: 'الشدة',
    sortGap: 'أكبر فجوة',
    sortCoverage: 'التغطية',
    sortPin: 'الاحتياج',
    sortName: 'الاسم',
    expandMatrix: 'توسيع',
    collapseMatrix: 'طيّ',
    governorateCol: 'المحافظة',
    legendTitle: 'مفتاح الخريطة',
    severityScale: 'مؤشر الشدة (١–٥)',
    coverageGapOverlay: 'فجوات التغطية',
    gapCritical: 'فجوة حرجة (<٤٠٪)',
    gapModerate: 'فجوة متوسطة (٤٠–٦٩٪)',
    gapAdequate: 'كافية (≥٧٠٪)',
    displacementNodes: 'تجمعات النازحين',
    idpFlowHint: 'مسار نزوح تخطيطي',
    healthFacilities: 'المرافق الصحية (تجريبي)',
    facFunctional: 'عامل',
    facPartial: 'عامل جزئياً',
    facNonFunctional: 'خارج الخدمة',
    severityBands: {
      1: 'طفيف',
      2: 'ضغط',
      3: 'شديد',
      4: 'شديد جداً',
      5: 'كارثي',
    },
    sectors: {
      all: 'جميع القطاعات',
      health: 'الصحة',
      wash: 'المياه والصرف الصحي',
      food: 'الأمن الغذائي',
      shelter: 'المأوى',
      protection: 'الحماية',
      nutrition: 'التغذية',
      education: 'التعليم',
    },
    drillDown: {
      population: 'السكان',
      pin: 'الأشخاص المحتاجون',
      idps: 'النازحون داخلياً',
      partners: 'الشركاء النشطون',
      facilities: 'المرافق الصحية',
      trendTitle: 'تطور مؤشر الشدة ربع السنوي',
      sectorBreakdown: 'المستهدفون والمخدومون وغير المغطى حسب القطاع',
      notesTitle: 'ملاحظات ميدانية (اصطناعية)',
      close: 'إغلاق اللوحة',
      prevGov: 'المحافظة السابقة',
      nextGov: 'المحافظة التالية',
      clickTip: 'انقر على شريط قطاع لتصفية الخريطة والمصفوفة',
    },
    mapControls: {
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      resetView: 'إعادة الضبط',
      openRail: 'نظرة عامة والطبقات',
      closeRail: 'إخفاء اللوحة',
      pCode: 'الرمز',
      idpsShort: 'نازحون',
      partnersShort: 'شركاء',
      clickToInspect: 'انقر على المحافظة للتفاصيل',
    },
    footerNote: 'بيانات اصطناعية توضيحية لغرض عرض واجهة نظم المعلومات الجغرافية فقط.',
    viewAlerts: 'التنبيهات',
  },
};

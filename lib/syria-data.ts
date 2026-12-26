import type { GovernorateCode } from './syria-geo';

export type SectorId =
  | 'all'
  | 'health'
  | 'wash'
  | 'food'
  | 'shelter'
  | 'protection'
  | 'nutrition'
  | 'education';

export type CoreSectorId = Exclude<SectorId, 'all'>;

export type QuarterId = '2025-Q3' | '2025-Q4' | '2026-Q1' | '2026-Q2';

export const CORE_SECTORS: CoreSectorId[] = [
  'health',
  'wash',
  'food',
  'shelter',
  'protection',
  'nutrition',
  'education',
];

export interface QuarterMeta {
  id: QuarterId;
  labelEn: string;
  labelAr: string;
  snapshotDateEn: string;
  snapshotDateAr: string;
  shortLabel: string;
}

export const QUARTERS: QuarterMeta[] = [
  {
    id: '2025-Q3',
    labelEn: 'Q3 2025',
    labelAr: 'الربع الثالث ٢٠٢٥',
    snapshotDateEn: '30 Sep 2025',
    snapshotDateAr: '٣٠ سبتمبر ٢٠٢٥',
    shortLabel: 'Q3 25',
  },
  {
    id: '2025-Q4',
    labelEn: 'Q4 2025',
    labelAr: 'الربع الرابع ٢٠٢٥',
    snapshotDateEn: '31 Dec 2025',
    snapshotDateAr: '٣١ ديسمبر ٢٠٢٥',
    shortLabel: 'Q4 25',
  },
  {
    id: '2026-Q1',
    labelEn: 'Q1 2026',
    labelAr: 'الربع الأول ٢٠٢٦',
    snapshotDateEn: '31 Mar 2026',
    snapshotDateAr: '٣١ مارس ٢٠٢٦',
    shortLabel: 'Q1 26',
  },
  {
    id: '2026-Q2',
    labelEn: 'Q2 2026',
    labelAr: 'الربع الثاني ٢٠٢٦',
    snapshotDateEn: '15 Jun 2026',
    snapshotDateAr: '١٥ يونيو ٢٠٢٦',
    shortLabel: 'Q2 26',
  },
];

export interface SectorMetrics {
  severity: number; // 1.0 - 5.0
  pin: number; // People in need
  targeted: number;
  reached: number;
  unmet: number;
  coveragePct: number; // 0 - 100
  gapPct: number; // 0 - 100
}

export interface GovernorateSnapshot {
  code: GovernorateCode;
  nameEn: string;
  nameAr: string;
  regionEn: string;
  regionAr: string;
  population: number;
  idps: number;
  activePartners: number;
  functionalFacilities: number;
  totalFacilities: number;
  overallSeverity: number; // 1.0 - 5.0
  totalPin: number;
  totalTargeted: number;
  totalReached: number;
  totalUnmet: number;
  coveragePct: number;
  gapPct: number;
  sectors: Record<CoreSectorId, SectorMetrics>;
  noteEn: string;
  noteAr: string;
}

export interface SyntheticAlert {
  id: string;
  quarter: QuarterId;
  gov: GovernorateCode;
  sector: CoreSectorId;
  level: 'critical' | 'warning';
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  dateEn: string;
  dateAr: string;
}

interface BaseGovSeed {
  code: GovernorateCode;
  nameEn: string;
  nameAr: string;
  regionEn: string;
  regionAr: string;
  population: number;
  pinRatio: number;
  idpShare: number;
  baseSeverity: number;
  baseCoverage: number;
  partners: number;
  functionalFac: number;
  totalFac: number;
  sectorBias: Record<CoreSectorId, { sev: number; cov: number }>;
  noteEn: string;
  noteAr: string;
}

// Clearly synthetic demo seeds loosely structured for realistic humanitarian GIS demonstration
const GOV_SEEDS: BaseGovSeed[] = [
  {
    code: 'SY07',
    nameEn: 'Idlib',
    nameAr: 'إدلب',
    regionEn: 'Northwest',
    regionAr: 'شمال غرب',
    population: 2940000,
    pinRatio: 0.84,
    idpShare: 0.62,
    baseSeverity: 4.7,
    baseCoverage: 36,
    partners: 42,
    functionalFac: 21,
    totalFac: 38,
    sectorBias: {
      health: { sev: 0.2, cov: -6 },
      wash: { sev: 0.1, cov: -4 },
      food: { sev: 0.1, cov: 12 },
      shelter: { sev: 0.3, cov: -11 },
      protection: { sev: 0.2, cov: -8 },
      nutrition: { sev: -0.2, cov: 5 },
      education: { sev: 0.0, cov: -7 },
    },
    noteEn: 'Synthetic briefing: High camp density in northern sub-districts continues to strain winterization, sanitation, and primary referral capacity.',
    noteAr: 'ملخص تجريبي: تؤدي الكثافة العالية في مخيمات الريف الشمالي إلى ضغط متزايد على خدمات المأوى والصرف الصحي والإحالة الطبية الأولية.',
  },
  {
    code: 'SY02',
    nameEn: 'Aleppo',
    nameAr: 'حلب',
    regionEn: 'North',
    regionAr: 'شمال',
    population: 4120000,
    pinRatio: 0.72,
    idpShare: 0.29,
    baseSeverity: 4.3,
    baseCoverage: 44,
    partners: 49,
    functionalFac: 34,
    totalFac: 56,
    sectorBias: {
      health: { sev: 0.1, cov: -2 },
      wash: { sev: 0.3, cov: -10 },
      food: { sev: 0.0, cov: 9 },
      shelter: { sev: 0.2, cov: -8 },
      protection: { sev: 0.0, cov: -1 },
      nutrition: { sev: -0.3, cov: 6 },
      education: { sev: 0.1, cov: -4 },
    },
    noteEn: 'Synthetic briefing: Aging water pumping lines in eastern neighborhoods and secondary displacement pockets drive elevated WASH and shelter gaps.',
    noteAr: 'ملخص تجريبي: تتسبب أعطال شبكات الضخ في الأحياء الشرقية وتجمعات النزوح الثانوي في اتساع فجوات المياه والمأوى.',
  },
  {
    code: 'SY09',
    nameEn: 'Deir-ez-Zor',
    nameAr: 'دير الزور',
    regionEn: 'East',
    regionAr: 'شرق',
    population: 1210000,
    pinRatio: 0.79,
    idpShare: 0.34,
    baseSeverity: 4.5,
    baseCoverage: 31,
    partners: 22,
    functionalFac: 9,
    totalFac: 24,
    sectorBias: {
      health: { sev: 0.3, cov: -9 },
      wash: { sev: 0.4, cov: -7 },
      food: { sev: 0.1, cov: 6 },
      shelter: { sev: -0.1, cov: 2 },
      protection: { sev: 0.2, cov: -6 },
      nutrition: { sev: 0.2, cov: -4 },
      education: { sev: 0.2, cov: -10 },
    },
    noteEn: 'Synthetic briefing: Acute medicine shortages and river-level fluctuations constrain safe drinking water and emergency obstetric services.',
    noteAr: 'ملخص تجريبي: يؤدي نقص الأدوية الحاد وتذبذب منسوب النهر إلى تقييد إمدادات المياه الآمنة وخدمات الطوارئ الطبية.',
  },
  {
    code: 'SY08',
    nameEn: 'Al-Hasakeh',
    nameAr: 'الحسكة',
    regionEn: 'Northeast',
    regionAr: 'شمال شرق',
    population: 1180000,
    pinRatio: 0.74,
    idpShare: 0.36,
    baseSeverity: 4.1,
    baseCoverage: 41,
    partners: 29,
    functionalFac: 16,
    totalFac: 29,
    sectorBias: {
      health: { sev: 0.0, cov: 3 },
      wash: { sev: 0.5, cov: -14 },
      food: { sev: 0.1, cov: 4 },
      shelter: { sev: -0.2, cov: 6 },
      protection: { sev: 0.1, cov: -5 },
      nutrition: { sev: 0.0, cov: 4 },
      education: { sev: -0.1, cov: -2 },
    },
    noteEn: 'Synthetic briefing: Recurrent water-station interruptions remain the dominant risk factor; trucking coverage offsets only a fraction of daily demand.',
    noteAr: 'ملخص تجريبي: لا تزال الانقطاعات المتكررة في محطات المياه عامل الخطر الأبرز، ولا تغطي الصهاريج سوى جزء محدود من الاحتياج اليومي.',
  },
  {
    code: 'SY11',
    nameEn: 'Ar-Raqqa',
    nameAr: 'الرقة',
    regionEn: 'Northeast',
    regionAr: 'شمال شرق',
    population: 790000,
    pinRatio: 0.71,
    idpShare: 0.28,
    baseSeverity: 3.9,
    baseCoverage: 37,
    partners: 18,
    functionalFac: 10,
    totalFac: 21,
    sectorBias: {
      health: { sev: 0.2, cov: -7 },
      wash: { sev: 0.2, cov: -3 },
      food: { sev: 0.0, cov: 11 },
      shelter: { sev: -0.2, cov: 2 },
      protection: { sev: 0.1, cov: -6 },
      nutrition: { sev: 0.1, cov: -3 },
      education: { sev: 0.2, cov: -9 },
    },
    noteEn: 'Synthetic briefing: Rural sub-districts face prolonged school rehabilitation backlogs and limited mobile clinic rotations.',
    noteAr: 'ملخص تجريبي: تواجه المناطق الريفية تراكمات طويلة في تأهيل المدارس ومحدودية في جولات العيادات المتنقلة.',
  },
  {
    code: 'SY03',
    nameEn: 'Rural Damascus',
    nameAr: 'ريف دمشق',
    regionEn: 'South-Central',
    regionAr: 'جنوب وسط',
    population: 3150000,
    pinRatio: 0.59,
    idpShare: 0.24,
    baseSeverity: 3.4,
    baseCoverage: 53,
    partners: 36,
    functionalFac: 32,
    totalFac: 49,
    sectorBias: {
      health: { sev: -0.1, cov: 5 },
      wash: { sev: 0.1, cov: -4 },
      food: { sev: 0.2, cov: 7 },
      shelter: { sev: 0.2, cov: -9 },
      protection: { sev: -0.1, cov: 2 },
      nutrition: { sev: -0.3, cov: 11 },
      education: { sev: -0.2, cov: 6 },
    },
    noteEn: 'Synthetic briefing: Returning households in peri-urban belts report housing damage and elevated livelihood stress despite improved clinic access.',
    noteAr: 'ملخص تجريبي: تشير الأسر العائدة في الضواحي إلى أضرار سكنية وضغوط معيشية مرتفعة رغم تحسن الوصول إلى العيادات.',
  },
  {
    code: 'SY04',
    nameEn: 'Homs',
    nameAr: 'حمص',
    regionEn: 'Central',
    regionAr: 'وسط',
    population: 1620000,
    pinRatio: 0.62,
    idpShare: 0.21,
    baseSeverity: 3.5,
    baseCoverage: 48,
    partners: 27,
    functionalFac: 22,
    totalFac: 36,
    sectorBias: {
      health: { sev: 0.1, cov: -1 },
      wash: { sev: 0.1, cov: -5 },
      food: { sev: 0.1, cov: 9 },
      shelter: { sev: 0.2, cov: -8 },
      protection: { sev: 0.0, cov: -2 },
      nutrition: { sev: -0.2, cov: 7 },
      education: { sev: 0.0, cov: -3 },
    },
    noteEn: 'Synthetic briefing: Eastern desert pockets experience long travel distances to trauma care and irregular bread/fuel supply lines.',
    noteAr: 'ملخص تجريبي: تواجه التجمعات الشرقية مسافات سفر طويلة للوصول إلى الرعاية الإسعافية وعدم انتظام في إمدادات الوقود والخبز.',
  },
  {
    code: 'SY05',
    nameEn: 'Hama',
    nameAr: 'حماة',
    regionEn: 'Central',
    regionAr: 'وسط',
    population: 1580000,
    pinRatio: 0.58,
    idpShare: 0.19,
    baseSeverity: 3.2,
    baseCoverage: 56,
    partners: 25,
    functionalFac: 20,
    totalFac: 31,
    sectorBias: {
      health: { sev: -0.1, cov: 4 },
      wash: { sev: 0.0, cov: 0 },
      food: { sev: 0.1, cov: 12 },
      shelter: { sev: 0.1, cov: -6 },
      protection: { sev: -0.1, cov: 3 },
      nutrition: { sev: -0.2, cov: 9 },
      education: { sev: 0.0, cov: 1 },
    },
    noteEn: 'Synthetic briefing: Agricultural input costs pressure rural households in northern Hama; nutrition screening maintains steady reach.',
    noteAr: 'ملخص تجريبي: تضغط تكاليف الإنتاج الزراعي على الأسر الريفية في شمال حماة مع استقرار نسبي في تغطية فحوصات التغذية.',
  },
  {
    code: 'SY12',
    nameEn: "Dar'a",
    nameAr: 'درعا',
    regionEn: 'South',
    regionAr: 'جنوب',
    population: 1020000,
    pinRatio: 0.61,
    idpShare: 0.14,
    baseSeverity: 3.4,
    baseCoverage: 39,
    partners: 16,
    functionalFac: 13,
    totalFac: 25,
    sectorBias: {
      health: { sev: 0.2, cov: -6 },
      wash: { sev: 0.1, cov: -3 },
      food: { sev: 0.0, cov: 8 },
      shelter: { sev: -0.1, cov: -2 },
      protection: { sev: 0.3, cov: -9 },
      nutrition: { sev: -0.2, cov: 5 },
      education: { sev: 0.1, cov: -5 },
    },
    noteEn: 'Synthetic briefing: Protection referral coverage and specialized health staffing remain below target across western border villages.',
    noteAr: 'ملخص تجريبي: تبقى تغطية إحالات الحماية والكوادر الطبية التخصصية دون المستوى المستهدف في القرى الغربية.',
  },
  {
    code: 'SY14',
    nameEn: 'Quneitra',
    nameAr: 'القنيطرة',
    regionEn: 'Southwest',
    regionAr: 'جنوب غرب',
    population: 185000,
    pinRatio: 0.63,
    idpShare: 0.22,
    baseSeverity: 3.1,
    baseCoverage: 45,
    partners: 9,
    functionalFac: 5,
    totalFac: 10,
    sectorBias: {
      health: { sev: 0.2, cov: -8 },
      wash: { sev: 0.1, cov: -4 },
      food: { sev: 0.0, cov: 12 },
      shelter: { sev: 0.1, cov: -6 },
      protection: { sev: 0.1, cov: -3 },
      nutrition: { sev: -0.3, cov: 8 },
      education: { sev: 0.0, cov: 2 },
    },
    noteEn: 'Synthetic briefing: Small partner footprint makes supply continuity sensitive to seasonal road closures and fuel costs.',
    noteAr: 'ملخص تجريبي: يجعل العدد المحدود للشركاء استمرارية الإمدادات حساسة لإغلاقات الطرق الموسمية وتكاليف الوقود.',
  },
  {
    code: 'SY06',
    nameEn: 'Lattakia',
    nameAr: 'اللاذقية',
    regionEn: 'Coastal',
    regionAr: 'الساحل',
    population: 1260000,
    pinRatio: 0.44,
    idpShare: 0.15,
    baseSeverity: 2.3,
    baseCoverage: 72,
    partners: 24,
    functionalFac: 21,
    totalFac: 26,
    sectorBias: {
      health: { sev: -0.2, cov: 6 },
      wash: { sev: -0.1, cov: 4 },
      food: { sev: 0.2, cov: 2 },
      shelter: { sev: 0.0, cov: -5 },
      protection: { sev: -0.2, cov: 3 },
      nutrition: { sev: -0.3, cov: 8 },
      education: { sev: -0.2, cov: 7 },
    },
    noteEn: 'Synthetic briefing: Core public health infrastructure remains largely operational; primary pressure centers on household purchasing power.',
    noteAr: 'ملخص تجريبي: لا تزال البنية التحتية الصحية الأساسية عاملة بمعظمها، ويتركز الضغط الأساسي على القدرة الشرائية للأسر.',
  },
  {
    code: 'SY13',
    nameEn: 'As-Sweida',
    nameAr: 'السويداء',
    regionEn: 'South',
    regionAr: 'جنوب',
    population: 480000,
    pinRatio: 0.49,
    idpShare: 0.11,
    baseSeverity: 2.5,
    baseCoverage: 58,
    partners: 12,
    functionalFac: 10,
    totalFac: 14,
    sectorBias: {
      health: { sev: 0.0, cov: 1 },
      wash: { sev: 0.2, cov: -7 },
      food: { sev: 0.2, cov: -2 },
      shelter: { sev: -0.3, cov: 11 },
      protection: { sev: -0.1, cov: 2 },
      nutrition: { sev: -0.3, cov: 9 },
      education: { sev: -0.2, cov: 6 },
    },
    noteEn: 'Synthetic briefing: Rising borehole pumping fuel expenses continue to affect rural drinking-water reliability.',
    noteAr: 'ملخص تجريبي: تستمر تكاليف وقود تشغيل الآبار في التأثير على موثوقية إمدادات مياه الشرب في القرى.',
  },
  {
    code: 'SY01',
    nameEn: 'Damascus',
    nameAr: 'دمشق',
    regionEn: 'Capital',
    regionAr: 'العاصمة',
    population: 2040000,
    pinRatio: 0.39,
    idpShare: 0.16,
    baseSeverity: 2.1,
    baseCoverage: 76,
    partners: 38,
    functionalFac: 29,
    totalFac: 33,
    sectorBias: {
      health: { sev: -0.3, cov: 8 },
      wash: { sev: -0.1, cov: 2 },
      food: { sev: 0.2, cov: -4 },
      shelter: { sev: -0.2, cov: 4 },
      protection: { sev: -0.2, cov: 5 },
      nutrition: { sev: -0.4, cov: 11 },
      education: { sev: -0.3, cov: 9 },
    },
    noteEn: 'Synthetic briefing: Referral hospital capacity is comparatively stable; economic vulnerability and utility costs remain key monitoring points.',
    noteAr: 'ملخص تجريبي: تتمتع مشافي الإحالة باستقرار نسبي، فيما تظل الهشاشة الاقتصادية وتكاليف الخدمات أبرز مؤشرات المتابعة.',
  },
  {
    code: 'SY10',
    nameEn: 'Tartous',
    nameAr: 'طرطوس',
    regionEn: 'Coastal',
    regionAr: 'الساحل',
    population: 920000,
    pinRatio: 0.36,
    idpShare: 0.12,
    baseSeverity: 1.8,
    baseCoverage: 79,
    partners: 19,
    functionalFac: 16,
    totalFac: 19,
    sectorBias: {
      health: { sev: -0.2, cov: 7 },
      wash: { sev: -0.2, cov: 6 },
      food: { sev: 0.2, cov: -5 },
      shelter: { sev: -0.3, cov: 9 },
      protection: { sev: -0.2, cov: 4 },
      nutrition: { sev: -0.3, cov: 10 },
      education: { sev: -0.3, cov: 8 },
    },
    noteEn: 'Synthetic briefing: Lowest relative severity among demo profiles, with adequate service reach across most essential sectors.',
    noteAr: 'ملخص تجريبي: أدنى مستوى شدة نسبي ضمن البيانات التجريبية، مع تغطية مقبولة في معظم القطاعات الأساسية.',
  },
];

// Quarter shifts make the timeline meaningfully alter severity, coverage, and PiN
const QUARTER_MODIFIERS: Record<
  QuarterId,
  { sevDelta: number; covDelta: number; pinMult: number; idpMult: number }
> = {
  '2025-Q3': { sevDelta: -0.25, covDelta: 6, pinMult: 0.94, idpMult: 0.96 },
  '2025-Q4': { sevDelta: 0.15, covDelta: -3, pinMult: 1.01, idpMult: 1.02 },
  '2026-Q1': { sevDelta: 0.30, covDelta: -6, pinMult: 1.05, idpMult: 1.04 },
  '2026-Q2': { sevDelta: 0.0, covDelta: 0, pinMult: 1.0, idpMult: 1.0 },
};

// Deterministic small pseudo-noise so each quarter looks organically varied per gov/sector
function hashJitter(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000 - 0.5; // -0.5 to 0.5
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

const SECTOR_PIN_SHARE: Record<CoreSectorId, number> = {
  health: 0.72,
  wash: 0.78,
  food: 0.85,
  shelter: 0.44,
  protection: 0.62,
  nutrition: 0.31,
  education: 0.49,
};

function buildSnapshotForQuarter(quarter: QuarterId): GovernorateSnapshot[] {
  const qMod = QUARTER_MODIFIERS[quarter];
  return GOV_SEEDS.map((seed) => {
    const qNoise = hashJitter(`${seed.code}-${quarter}`);
    const totalPin = Math.round(
      seed.population * seed.pinRatio * qMod.pinMult * (1 + qNoise * 0.04)
    );
    const idps = Math.round(totalPin * seed.idpShare * qMod.idpMult * (1 + qNoise * 0.05));

    const sectors = {} as Record<CoreSectorId, SectorMetrics>;
    let sumTargeted = 0;
    let sumReached = 0;
    let sumSev = 0;

    for (const sec of CORE_SECTORS) {
      const bias = seed.sectorBias[sec];
      const sNoise = hashJitter(`${seed.code}-${quarter}-${sec}`);
      // Winter spike for shelter in Q4/Q1; summer water spike in Q3
      const seasonalSev =
        (quarter === '2025-Q4' || quarter === '2026-Q1') && sec === 'shelter'
          ? 0.35
          : quarter === '2025-Q3' && sec === 'wash'
          ? 0.25
          : 0;
      const seasonalCov =
        (quarter === '2025-Q4' || quarter === '2026-Q1') && sec === 'shelter'
          ? -5
          : 0;

      const severity = Number(
        clamp(
          seed.baseSeverity + bias.sev + qMod.sevDelta + seasonalSev + sNoise * 0.35,
          1.1,
          5.0
        ).toFixed(1)
      );
      const coveragePct = Math.round(
        clamp(
          seed.baseCoverage + bias.cov + qMod.covDelta + seasonalCov + sNoise * 9,
          14,
          92
        )
      );
      const gapPct = 100 - coveragePct;
      const pin = Math.round(totalPin * SECTOR_PIN_SHARE[sec] * (1 + sNoise * 0.08));
      const targeted = Math.round(pin * clamp(0.76 + (5 - severity) * 0.04, 0.68, 0.92));
      const reached = Math.round((targeted * coveragePct) / 100);
      const unmet = Math.max(0, targeted - reached);

      sectors[sec] = {
        severity,
        pin,
        targeted,
        reached,
        unmet,
        coveragePct,
        gapPct,
      };

      sumTargeted += targeted;
      sumReached += reached;
      sumSev += severity;
    }

    const overallSeverity = Number(
      clamp(sumSev / CORE_SECTORS.length, 1.0, 5.0).toFixed(1)
    );
    const coveragePct = Math.round((sumReached / Math.max(1, sumTargeted)) * 100);
    const gapPct = 100 - coveragePct;
    const totalUnmet = Math.max(0, sumTargeted - sumReached);

    const facDelta =
      quarter === '2026-Q1' ? -1 : quarter === '2025-Q3' ? 1 : 0;

    return {
      code: seed.code,
      nameEn: seed.nameEn,
      nameAr: seed.nameAr,
      regionEn: seed.regionEn,
      regionAr: seed.regionAr,
      population: seed.population,
      idps,
      activePartners: Math.max(5, seed.partners + (quarter === '2025-Q3' ? 2 : 0)),
      functionalFacilities: clamp(seed.functionalFac + facDelta, 3, seed.totalFac),
      totalFacilities: seed.totalFac,
      overallSeverity,
      totalPin,
      totalTargeted: sumTargeted,
      totalReached: sumReached,
      totalUnmet,
      coveragePct,
      gapPct,
      sectors,
      noteEn: seed.noteEn,
      noteAr: seed.noteAr,
    };
  });
}

export const SNAPSHOTS_BY_QUARTER: Record<QuarterId, GovernorateSnapshot[]> = {
  '2025-Q3': buildSnapshotForQuarter('2025-Q3'),
  '2025-Q4': buildSnapshotForQuarter('2025-Q4'),
  '2026-Q1': buildSnapshotForQuarter('2026-Q1'),
  '2026-Q2': buildSnapshotForQuarter('2026-Q2'),
};

export const SYNTHETIC_ALERTS: SyntheticAlert[] = [
  {
    id: 'al-1',
    quarter: '2026-Q2',
    gov: 'SY07',
    sector: 'shelter',
    level: 'critical',
    titleEn: 'Severe shelter gap in northern sites',
    titleAr: 'فجوة مأوى حرجة في المخيمات الشمالية',
    summaryEn: 'Synthetic alert: Coverage fell below 30% following simulated tent replacement delays.',
    summaryAr: 'تنبيه تجريبي: انخفضت التغطية دون ٣٠٪ نتيجة تأخر افتراضي في استبدال الخيام.',
    dateEn: '12 Jun 2026',
    dateAr: '١٢ يونيو ٢٠٢٦',
  },
  {
    id: 'al-2',
    quarter: '2026-Q2',
    gov: 'SY08',
    sector: 'wash',
    level: 'critical',
    titleEn: 'Water station disruption flagged',
    titleAr: 'انقطاع افتراضي في محطة المياه الرئيسية',
    summaryEn: 'Synthetic alert: Pumping output dropped 40%, increasing reliance on emergency water trucking.',
    summaryAr: 'تنبيه تجريبي: تراجعت قدرة الضخ ٤٠٪ مع تزايد الاعتماد على نقل المياه بالصهاريج.',
    dateEn: '09 Jun 2026',
    dateAr: '٠٩ يونيو ٢٠٢٦',
  },
  {
    id: 'al-3',
    quarter: '2026-Q2',
    gov: 'SY09',
    sector: 'health',
    level: 'critical',
    titleEn: 'Essential medicine stockout risk',
    titleAr: 'مخاطر نفاد الأدوية الأساسية',
    summaryEn: 'Synthetic alert: 3 modeled clinics report under 2 weeks of maternal & trauma supplies.',
    summaryAr: 'تنبيه تجريبي: ٣ عيادات ضمن النموذج تبلغ عن مخزون يكفي لأقل من أسبوعين.',
    dateEn: '04 Jun 2026',
    dateAr: '٠٤ يونيو ٢٠٢٦',
  },
  {
    id: 'al-4',
    quarter: '2026-Q2',
    gov: 'SY11',
    sector: 'education',
    level: 'warning',
    titleEn: 'Rural learning spaces below target',
    titleAr: 'تراجع تغطية المساحات التعليمية الريفية',
    summaryEn: 'Synthetic alert: Elevated summer drop-out risk flagged across eastern sub-districts.',
    summaryAr: 'تنبيه تجريبي: مؤشرات ارتفاع خطر التسرب المدرسي في النواحي الشرقية.',
    dateEn: '28 May 2026',
    dateAr: '٢٨ مايو ٢٠٢٦',
  },
  {
    id: 'al-5',
    quarter: '2026-Q2',
    gov: 'SY12',
    sector: 'protection',
    level: 'warning',
    titleEn: 'Referral staffing deficit',
    titleAr: 'نقص كوادر إحالة الحماية',
    summaryEn: 'Synthetic alert: Mobile case-management capacity covers under 35% of modeled caseload.',
    summaryAr: 'تنبيه تجريبي: تغطي فرق إدارة الحالة المتنقلة أقل من ٣٥٪ من الحالات التقديرية.',
    dateEn: '21 May 2026',
    dateAr: '٢١ مايو ٢٠٢٦',
  },
  // Q1 2026
  {
    id: 'al-6',
    quarter: '2026-Q1',
    gov: 'SY07',
    sector: 'shelter',
    level: 'critical',
    titleEn: 'Winter heating & tent backlog',
    titleAr: 'تراكم احتياجات التدفئة والمأوى الشتوي',
    summaryEn: 'Synthetic alert: Cold-snap simulation pushed shelter severity index to 5.0.',
    summaryAr: 'تنبيه تجريبي: دفعت محاكاة موجة البرد مؤشر شدة المأوى إلى ٥.٠.',
    dateEn: '19 Mar 2026',
    dateAr: '١٩ مارس ٢٠٢٦',
  },
  {
    id: 'al-7',
    quarter: '2026-Q1',
    gov: 'SY02',
    sector: 'wash',
    level: 'critical',
    titleEn: 'Eastern Aleppo pump outage',
    titleAr: 'توقف محطة ضخ في شرق حلب',
    summaryEn: 'Synthetic alert: Simulated maintenance delay widened WASH gap beyond 68%.',
    summaryAr: 'تنبيه تجريبي: أدى تأخر صيانة افتراضي إلى توسيع فجوة المياه لأكثر من ٦٨٪.',
    dateEn: '08 Mar 2026',
    dateAr: '٠٨ مارس ٢٠٢٦',
  },
  {
    id: 'al-8',
    quarter: '2026-Q1',
    gov: 'SY09',
    sector: 'nutrition',
    level: 'warning',
    titleEn: 'Elevated nutrition screening demand',
    titleAr: 'ارتفاع الطلب على فحوصات التغذية',
    summaryEn: 'Synthetic alert: Outpatient clinic visits rose 18% quarter-over-quarter.',
    summaryAr: 'تنبيه تجريبي: ارتفعت زيارات العيادات الخارجية بنسبة ١٨٪ مقارنة بالربع السابق.',
    dateEn: '22 Feb 2026',
    dateAr: '٢٢ فبراير ٢٠٢٦',
  },
  // Q4 2025
  {
    id: 'al-9',
    quarter: '2025-Q4',
    gov: 'SY04',
    sector: 'shelter',
    level: 'warning',
    titleEn: 'Winterization funding shortfall',
    titleAr: 'عجز في تمويل مستلزمات الشتاء',
    summaryEn: 'Synthetic alert: Rural Homs winter shelter distribution lagged target by 28%.',
    summaryAr: 'تنبيه تجريبي: تأخر توزيع مستلزمات الشتاء في ريف حمص عن المستهدف بنسبة ٢٨٪.',
    dateEn: '18 Dec 2025',
    dateAr: '١٨ ديسمبر ٢٠٢٥',
  },
  {
    id: 'al-10',
    quarter: '2025-Q4',
    gov: 'SY09',
    sector: 'health',
    level: 'critical',
    titleEn: 'Cold-chain power interruption',
    titleAr: 'انقطاع الطاقة عن سلسلة التبريد',
    summaryEn: 'Synthetic alert: Backup generator fuel shortfall impacted 2 rural immunization posts.',
    summaryAr: 'تنبيه تجريبي: أثر نقص وقود المولدات على نقطتي تحصين ريفيتين.',
    dateEn: '05 Dec 2025',
    dateAr: '٠٥ ديسمبر ٢٠٢٥',
  },
  // Q3 2025
  {
    id: 'al-11',
    quarter: '2025-Q3',
    gov: 'SY08',
    sector: 'wash',
    level: 'critical',
    titleEn: 'Peak summer water scarcity',
    titleAr: 'ذروة شح المياه الصيفية',
    summaryEn: 'Synthetic alert: Elevated temperatures heightened waterborne illness risk indicators.',
    summaryAr: 'تنبيه تجريبي: أدى ارتفاع الحرارة إلى تصاعد مؤشرات خطر الأمراض المنقولة بالمياه.',
    dateEn: '24 Aug 2025',
    dateAr: '٢٤ أغسطس ٢٠٢٥',
  },
  {
    id: 'al-12',
    quarter: '2025-Q3',
    gov: 'SY02',
    sector: 'food',
    level: 'warning',
    titleEn: 'Staple basket price pressure',
    titleAr: 'ضغوط أسعار السلة الغذائية',
    summaryEn: 'Synthetic alert: Modeled food basket cost increased 11% over prior period.',
    summaryAr: 'تنبيه تجريبي: ارتفعت تكلفة السلة الغذائية النموذجية بنسبة ١١٪.',
    dateEn: '10 Aug 2025',
    dateAr: '١٠ أغسطس ٢٠٢٥',
  },
];

// Color & semantic helpers
export function getSeverityBand(severity: number): 1 | 2 | 3 | 4 | 5 {
  if (severity >= 4.5) return 5;
  if (severity >= 3.7) return 4;
  if (severity >= 2.9) return 3;
  if (severity >= 2.1) return 2;
  return 1;
}

export const SEVERITY_COLORS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: '#3B82F6',
  2: '#FACC15',
  3: '#FB923C',
  4: '#F87171',
  5: '#FB7185',
};

export type GapLevel = 'critical' | 'moderate' | 'adequate';

export function getGapLevel(coveragePct: number): GapLevel {
  if (coveragePct < 40) return 'critical';
  if (coveragePct < 70) return 'moderate';
  return 'adequate';
}

export const GAP_COLORS: Record<GapLevel, string> = {
  critical: '#00E5FF',
  moderate: '#A855F7',
  adequate: '#10B981',
};

export function getMetricsForSector(gov: GovernorateSnapshot, sector: SectorId) {
  if (sector === 'all') {
    return {
      severity: gov.overallSeverity,
      pin: gov.totalPin,
      targeted: gov.totalTargeted,
      reached: gov.totalReached,
      unmet: gov.totalUnmet,
      coveragePct: gov.coveragePct,
      gapPct: gov.gapPct,
    };
  }
  return gov.sectors[sector];
}

export function formatCompact(value: number, lang: 'en' | 'ar'): string {
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : 'en-US';
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    })}${lang === 'ar' ? ' م' : 'M'}`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000).toLocaleString(locale)}${lang === 'ar' ? ' ألف' : 'K'}`;
  }
  return value.toLocaleString(locale);
}

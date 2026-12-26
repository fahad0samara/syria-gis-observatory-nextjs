export type GovernorateCode =
  | 'SY01'
  | 'SY02'
  | 'SY03'
  | 'SY04'
  | 'SY05'
  | 'SY06'
  | 'SY07'
  | 'SY08'
  | 'SY09'
  | 'SY10'
  | 'SY11'
  | 'SY12'
  | 'SY13'
  | 'SY14';

export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 660;

// Equirectangular projection centered on Syria with cos(35°) aspect compensation
const LON_MIN = 35.38;
const LON_MAX = 42.68;
const LAT_MIN = 32.02;
const LAT_MAX = 37.55;
const COS_LAT = Math.cos((35 * Math.PI) / 180);

export function projectCoord([lon, lat]: [number, number]): [number, number] {
  const usableW = MAP_WIDTH - 40;
  const usableH = MAP_HEIGHT - 40;
  const dataW = (LON_MAX - LON_MIN) * COS_LAT;
  const dataH = LAT_MAX - LAT_MIN;
  const scale = Math.min(usableW / dataW, usableH / dataH);
  const offsetX = (MAP_WIDTH - dataW * scale) / 2;
  const offsetY = (MAP_HEIGHT - dataH * scale) / 2;

  const x = offsetX + (lon - LON_MIN) * COS_LAT * scale;
  const y = offsetY + (LAT_MAX - lat) * scale;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function toPath(coords: [number, number][]): string {
  return (
    coords
      .map((pt, i) => {
        const [x, y] = projectCoord(pt);
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

function toPolyline(coords: [number, number][]): string {
  return coords
    .map((pt, i) => {
      const [x, y] = projectCoord(pt);
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
}

// Shared topological vertex dictionary so adjacent governorates fit seamlessly
const V: Record<string, [number, number]> = {
  // Coast & Lebanon border
  nw_tip: [35.92, 35.96],
  lat_coast1: [35.75, 35.53],
  lat_coast2: [35.90, 35.24],
  lat_tar_c: [35.93, 35.14],
  tar_coast1: [35.87, 34.89],
  tar_leb_c: [35.97, 34.63],
  tar_hom_leb: [36.32, 34.64],
  hom_leb1: [36.52, 34.48],
  hom_leb2: [36.58, 34.20],
  rd_leb1: [36.22, 33.86],
  rd_leb2: [35.94, 33.54],
  qun_gol1: [35.74, 33.30],
  qun_gol2: [35.63, 33.00],
  qun_dar_sw: [35.73, 32.72],

  // Southern Jordan border
  dar_jor1: [36.02, 32.62],
  dar_jor2: [36.34, 32.51],
  dar_swe_jor: [36.50, 32.42],
  swe_jor1: [36.86, 32.31],
  swe_jor2: [37.26, 32.46],
  swe_rd_jor: [37.45, 32.60],
  rd_jor1: [38.12, 32.92],
  rd_hom_jor: [38.79, 33.37],

  // Eastern Iraq border
  hom_irq1: [39.42, 33.76],
  hom_dez_irq: [40.02, 34.12],
  dez_irq1: [40.66, 34.43],
  dez_irq2: [40.96, 34.46],
  dez_irq3: [41.05, 34.96],
  dez_has_irq: [41.18, 35.42],
  has_irq1: [41.30, 36.02],
  has_irq2: [41.78, 36.58],
  has_irq3: [42.06, 37.04],
  has_ne_tip: [42.38, 37.12],

  // Northern Turkey border
  has_tr1: [41.92, 37.28],
  has_tr2: [41.22, 37.07],
  has_tr3: [40.65, 36.90],
  has_tr4: [40.06, 36.85],
  has_raq_tr: [39.75, 36.75],
  raq_tr1: [39.25, 36.68],
  raq_tr2: [38.89, 36.70],
  raq_alp_tr: [38.62, 36.74],
  alp_tr1: [38.22, 36.89],
  alp_tr2: [37.98, 36.84],
  alp_tr3: [37.50, 36.68],
  alp_tr4: [37.06, 36.66],
  alp_tr5: [36.76, 36.76],
  alp_idl_tr: [36.58, 36.38],
  idl_tr1: [36.42, 36.22],
  idl_tr2: [36.32, 36.02],
  idl_lat_tr: [36.26, 35.85],
  lat_tr1: [36.04, 35.93],

  // Internal shared vertices
  lat_idl_ham: [36.28, 35.47],
  lat_tar_ham: [36.28, 35.12],
  tar_ham_hom: [36.36, 34.86],
  idl_ham1: [36.72, 35.46],
  idl_ham_alp: [37.16, 35.56],
  idl_alp1: [36.88, 35.88],
  idl_alp2: [36.76, 36.14],
  ham_alp_raq: [37.84, 35.62],
  alp_raq1: [38.08, 36.12],
  alp_raq2: [38.24, 36.42],
  ham_hom1: [37.06, 34.96],
  ham_hom2: [37.64, 35.02],
  ham_hom_raq: [38.34, 35.22],
  hom_raq_dez: [39.18, 35.34],
  raq_dez_has: [39.74, 35.72],
  raq_has1: [39.66, 36.26],
  dez_has1: [40.44, 35.66],
  hom_dez1: [39.42, 34.72],
  hom_rd1: [37.18, 34.16],
  hom_rd2: [37.95, 34.04],
  hom_rd3: [38.52, 33.86],
  qun_dar1: [35.92, 33.08],
  qun_dar_rd: [36.02, 33.34],
  dar_rd1: [36.36, 33.24],
  dar_swe_rd: [36.68, 33.18],
  dar_swe1: [36.56, 32.86],
  swe_rd1: [37.08, 33.08],
  swe_rd2: [37.34, 32.82],
};

// Damascus enclave (slightly enlarged schematically for clear selection/click target)
const DAMASCUS_POLY: [number, number][] = [
  [36.20, 33.60],
  [36.34, 33.61],
  [36.42, 33.53],
  [36.39, 33.42],
  [36.25, 33.41],
  [36.17, 33.49],
];

const RAW_POLYGONS: Record<GovernorateCode, [number, number][]> = {
  SY01: DAMASCUS_POLY,
  SY02: [
    V.alp_tr5, V.alp_tr4, V.alp_tr3, V.alp_tr2, V.alp_tr1,
    V.raq_alp_tr, V.alp_raq2, V.alp_raq1, V.ham_alp_raq,
    V.idl_ham_alp, V.idl_alp1, V.idl_alp2, V.alp_idl_tr,
  ],
  SY03: [
    V.hom_leb2, V.hom_rd1, V.hom_rd2, V.hom_rd3, V.rd_hom_jor,
    V.rd_jor1, V.swe_rd_jor, V.swe_rd2, V.swe_rd1, V.dar_swe_rd,
    V.dar_rd1, V.qun_dar_rd, V.rd_leb2, V.rd_leb1,
  ],
  SY04: [
    V.tar_hom_leb, V.tar_ham_hom, V.ham_hom1, V.ham_hom2,
    V.ham_hom_raq, V.hom_raq_dez, V.hom_dez1, V.hom_dez_irq,
    V.hom_irq1, V.rd_hom_jor, V.hom_rd3, V.hom_rd2, V.hom_rd1,
    V.hom_leb2, V.hom_leb1,
  ],
  SY05: [
    V.lat_tar_ham, V.lat_idl_ham, V.idl_ham1, V.idl_ham_alp,
    V.ham_alp_raq, V.ham_hom_raq, V.ham_hom2, V.ham_hom1, V.tar_ham_hom,
  ],
  SY06: [
    V.nw_tip, V.lat_tr1, V.idl_lat_tr, V.lat_idl_ham,
    V.lat_tar_ham, V.lat_tar_c, V.lat_coast2, V.lat_coast1,
  ],
  SY07: [
    V.idl_lat_tr, V.idl_tr2, V.idl_tr1, V.alp_idl_tr,
    V.idl_alp2, V.idl_alp1, V.idl_ham_alp, V.idl_ham1, V.lat_idl_ham,
  ],
  SY08: [
    V.has_raq_tr, V.has_tr4, V.has_tr3, V.has_tr2, V.has_tr1,
    V.has_ne_tip, V.has_irq3, V.has_irq2, V.has_irq1, V.dez_has_irq,
    V.dez_has1, V.raq_dez_has, V.raq_has1,
  ],
  SY09: [
    V.hom_raq_dez, V.raq_dez_has, V.dez_has1, V.dez_has_irq,
    V.dez_irq3, V.dez_irq2, V.dez_irq1, V.hom_dez_irq, V.hom_dez1,
  ],
  SY10: [
    V.lat_tar_c, V.lat_tar_ham, V.tar_ham_hom, V.tar_hom_leb,
    V.tar_leb_c, V.tar_coast1,
  ],
  SY11: [
    V.raq_alp_tr, V.raq_tr2, V.raq_tr1, V.has_raq_tr,
    V.raq_has1, V.raq_dez_has, V.hom_raq_dez, V.ham_hom_raq,
    V.ham_alp_raq, V.alp_raq1, V.alp_raq2,
  ],
  SY12: [
    V.qun_dar_rd, V.dar_rd1, V.dar_swe_rd, V.dar_swe1,
    V.dar_swe_jor, V.dar_jor2, V.dar_jor1, V.qun_dar_sw, V.qun_dar1,
  ],
  SY13: [
    V.dar_swe_rd, V.swe_rd1, V.swe_rd2, V.swe_rd_jor,
    V.swe_jor2, V.swe_jor1, V.dar_swe_jor, V.dar_swe1,
  ],
  SY14: [
    V.rd_leb2, V.qun_dar_rd, V.qun_dar1, V.qun_dar_sw,
    V.qun_gol2, V.qun_gol1,
  ],
};

// Label anchor centers (lon, lat) tuned for clean non-overlapping labels
const RAW_CENTERS: Record<GovernorateCode, [number, number]> = {
  SY01: [36.29, 33.51], // Damascus
  SY02: [37.45, 36.26], // Aleppo
  SY03: [37.26, 33.66], // Rural Damascus
  SY04: [38.22, 34.48], // Homs
  SY05: [37.22, 35.24], // Hama
  SY06: [36.02, 35.53], // Lattakia
  SY07: [36.64, 35.88], // Idlib
  SY08: [40.78, 36.44], // Al-Hasakeh
  SY09: [40.18, 35.06], // Deir-ez-Zor
  SY10: [36.10, 34.88], // Tartous
  SY11: [38.92, 36.02], // Ar-Raqqa
  SY12: [36.24, 32.86], // Dar'a
  SY13: [36.92, 32.72], // As-Sweida
  SY14: [35.80, 33.08], // Quneitra
};

export const GOVERNORATE_PATHS: Record<GovernorateCode, string> = Object.fromEntries(
  (Object.keys(RAW_POLYGONS) as GovernorateCode[]).map((code) => [code, toPath(RAW_POLYGONS[code])])
) as Record<GovernorateCode, string>;

export const GOVERNORATE_CENTERS: Record<GovernorateCode, [number, number]> = Object.fromEntries(
  (Object.keys(RAW_CENTERS) as GovernorateCode[]).map((code) => [code, projectCoord(RAW_CENTERS[code])])
) as Record<GovernorateCode, [number, number]>;

// Stylized Euphrates river spline crossing northern & eastern Syria
export const EUPHRATES_PATH = toPolyline([
  [38.01, 36.82],
  [38.12, 36.45],
  [38.30, 36.02],
  [38.58, 35.85],
  [39.02, 35.93],
  [39.48, 35.72],
  [39.88, 35.55],
  [40.15, 35.33],
  [40.48, 35.02],
  [40.78, 34.62],
  [40.96, 34.45],
]);

// Stylized Orontes (Asi) hint on the western corridor
export const ORONTES_PATH = toPolyline([
  [36.52, 34.52],
  [36.70, 34.74],
  [36.74, 35.14],
  [36.38, 35.52],
  [36.38, 35.92],
  [36.22, 36.12],
]);

export interface HealthFacilityNode {
  id: string;
  gov: GovernorateCode;
  lonLat: [number, number];
  nameEn: string;
  nameAr: string;
  status: 'functional' | 'partial' | 'non_functional';
}

export const HEALTH_FACILITIES: HealthFacilityNode[] = [
  { id: 'hf-01', gov: 'SY01', lonLat: [36.28, 33.52], nameEn: 'Al-Mowasat Demo Hospital', nameAr: 'مشفى المواساة (تجريبي)', status: 'functional' },
  { id: 'hf-02', gov: 'SY01', lonLat: [36.34, 33.48], nameEn: 'Damascus Central Clinic', nameAr: 'عيادة دمشق المركزية', status: 'functional' },
  { id: 'hf-03', gov: 'SY02', lonLat: [37.16, 36.20], nameEn: 'Aleppo University Hub', nameAr: 'مركز حلب الطبي', status: 'partial' },
  { id: 'hf-04', gov: 'SY02', lonLat: [37.05, 36.58], nameEn: 'Azaz Referral Unit', nameAr: 'وحدة إحالة أعزاز', status: 'functional' },
  { id: 'hf-05', gov: 'SY02', lonLat: [37.86, 36.48], nameEn: 'Manbij General Post', nameAr: 'مركز منبج العام', status: 'partial' },
  { id: 'hf-06', gov: 'SY03', lonLat: [36.45, 33.58], nameEn: 'Eastern Ghouta Clinic', nameAr: 'مركز الغوطة الشرقية', status: 'partial' },
  { id: 'hf-07', gov: 'SY03', lonLat: [36.68, 33.92], nameEn: 'Qalamoun Health Point', nameAr: 'نقطة صحة القلمون', status: 'non_functional' },
  { id: 'hf-08', gov: 'SY04', lonLat: [36.72, 34.73], nameEn: 'Homs Regional Center', nameAr: 'مركز حمص الإقليمي', status: 'functional' },
  { id: 'hf-09', gov: 'SY04', lonLat: [38.28, 34.56], nameEn: 'Palmyra Field Clinic', nameAr: 'عيادة تدمر الميدانية', status: 'non_functional' },
  { id: 'hf-10', gov: 'SY05', lonLat: [36.75, 35.13], nameEn: 'Hama Central Facility', nameAr: 'مشفى حماة المركزي', status: 'functional' },
  { id: 'hf-11', gov: 'SY05', lonLat: [37.24, 35.22], nameEn: 'Salamiyah Care Post', nameAr: 'مركز سلمية الصحي', status: 'partial' },
  { id: 'hf-12', gov: 'SY06', lonLat: [35.79, 35.53], nameEn: 'Lattakia Coastal Hospital', nameAr: 'مشفى اللاذقية الساحلي', status: 'functional' },
  { id: 'hf-13', gov: 'SY07', lonLat: [36.63, 35.93], nameEn: 'Idlib Trauma Center', nameAr: 'مركز إصابات إدلب', status: 'partial' },
  { id: 'hf-14', gov: 'SY07', lonLat: [36.44, 36.10], nameEn: 'Northern Camp Clinic', nameAr: 'عيادة مخيمات الشمال', status: 'non_functional' },
  { id: 'hf-15', gov: 'SY07', lonLat: [36.68, 35.66], nameEn: 'Maarrat Health Post', nameAr: 'نقطة معرة النعمان', status: 'non_functional' },
  { id: 'hf-16', gov: 'SY08', lonLat: [40.74, 36.50], nameEn: 'Al-Hasakeh General', nameAr: 'مشفى الحسكة العام', status: 'partial' },
  { id: 'hf-17', gov: 'SY08', lonLat: [41.22, 37.04], nameEn: 'Qamishli Hub Clinic', nameAr: 'مركز القامشلي الصحي', status: 'functional' },
  { id: 'hf-18', gov: 'SY08', lonLat: [41.05, 36.18], nameEn: 'East Rural Unit', nameAr: 'وحدة الريف الشرقي', status: 'non_functional' },
  { id: 'hf-19', gov: 'SY09', lonLat: [40.14, 35.33], nameEn: 'Deir-ez-Zor River Unit', nameAr: 'وحدة دير الزور', status: 'non_functional' },
  { id: 'hf-20', gov: 'SY09', lonLat: [40.72, 34.72], nameEn: 'Mayadin Mobile Clinic', nameAr: 'عيادة الميادين المتنقلة', status: 'partial' },
  { id: 'hf-21', gov: 'SY10', lonLat: [35.89, 34.89], nameEn: 'Tartous Port Hospital', nameAr: 'مشفى طرطوس', status: 'functional' },
  { id: 'hf-22', gov: 'SY11', lonLat: [39.01, 35.95], nameEn: 'Ar-Raqqa Central Hub', nameAr: 'مركز الرقة الطبي', status: 'partial' },
  { id: 'hf-23', gov: 'SY11', lonLat: [38.58, 35.86], nameEn: 'Tabqa Maternity Post', nameAr: 'وحدة أمومة الطبقة', status: 'partial' },
  { id: 'hf-24', gov: 'SY12', lonLat: [36.10, 32.62], nameEn: 'Dar’a South Clinic', nameAr: 'عيادة درعا الجنوبية', status: 'partial' },
  { id: 'hf-25', gov: 'SY13', lonLat: [36.57, 32.71], nameEn: 'As-Sweida National', nameAr: 'مشفى السويداء', status: 'functional' },
  { id: 'hf-26', gov: 'SY14', lonLat: [35.83, 33.17], nameEn: 'Quneitra Health Post', nameAr: 'نقطة صحة القنيطرة', status: 'partial' },
];

export interface DisplacementCorridor {
  id: string;
  from: GovernorateCode;
  to: GovernorateCode;
  intensity: number; // 0.3 - 1
}

export const DISPLACEMENT_CORRIDORS: DisplacementCorridor[] = [
  { id: 'dc-1', from: 'SY05', to: 'SY07', intensity: 0.95 },
  { id: 'dc-2', from: 'SY04', to: 'SY02', intensity: 0.72 },
  { id: 'dc-3', from: 'SY09', to: 'SY08', intensity: 0.85 },
  { id: 'dc-4', from: 'SY09', to: 'SY11', intensity: 0.76 },
  { id: 'dc-5', from: 'SY12', to: 'SY03', intensity: 0.58 },
  { id: 'dc-6', from: 'SY03', to: 'SY01', intensity: 0.62 },
  { id: 'dc-7', from: 'SY04', to: 'SY06', intensity: 0.45 },
];

export interface RegionLabel {
  id: string;
  en: string;
  ar: string;
  lonLat: [number, number];
  isWater?: boolean;
}

export const NEIGHBOR_LABELS: RegionLabel[] = [
  { id: 'tr', en: 'TURKEY', ar: 'تركيا', lonLat: [38.9, 37.25] },
  { id: 'iq', en: 'IRAQ', ar: 'العراق', lonLat: [41.75, 34.4] },
  { id: 'jo', en: 'JORDAN', ar: 'الأردن', lonLat: [37.45, 32.16] },
  { id: 'lb', en: 'LEBANON', ar: 'لبنان', lonLat: [35.72, 34.12] },
  { id: 'med', en: 'Mediterranean Sea', ar: 'البحر المتوسط', lonLat: [35.56, 35.12], isWater: true },
];

// Graticule grid reference lines
export const GRATICULE_LATS = [33, 34, 35, 36, 37];
export const GRATICULE_LONS = [36, 37, 38, 39, 40, 41, 42];

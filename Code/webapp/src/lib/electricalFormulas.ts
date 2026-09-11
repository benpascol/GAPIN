/**
 * Standar Perhitungan Teknik Elektro untuk Proyek GAPIN
 * Standar Referensi:
 * - NEMA MG-1 & ANSI C84.1 (Voltage & Current Unbalance)
 * - IEEE C57.91-2011 (Guide for Loading Mineral-Oil-Immersed Transformers)
 * - SPLN D3.002-1: 2007 (Spesifikasi Trafo Distribusi PLN)
 */

export interface UnbalanceResult {
  vAvg: number;
  maxVDev: number;
  vur: number; // Voltage Unbalance Rate (%)
  vStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
  iAvg: number;
  maxIDev: number;
  cur: number; // Current Unbalance Rate (%)
  iStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
}

export interface TransformerAgingResult {
  hotSpotTemp: number; // Estimated Hotspot Temperature (°C)
  agingFactor: number; // FAA (Aging Acceleration Factor)
  lossOfLifePercentPerDay: number;
  estimatedRemainingYears: number;
  status: 'EXCELLENT' | 'NORMAL' | 'DEGRADED' | 'CRITICAL';
}

export interface TechnicalLossResult {
  neutralCurrent: number; // IN (A)
  powerLossKW: number; // kW
  monthlyLossKWh: number; // kWh/bulan
  monthlyCostIDR: number; // Rupiah/bulan
}

/**
 * 1. Kalkulasi NEMA Voltage & Current Unbalance
 */
export function calculateNemaUnbalance(
  vr: number,
  vs: number,
  vt: number,
  ir: number,
  is: number,
  it: number
): UnbalanceResult {
  // Voltage
  const vAvg = (vr + vs + vt) / 3;
  const devVR = Math.abs(vr - vAvg);
  const devVS = Math.abs(vs - vAvg);
  const devVT = Math.abs(vt - vAvg);
  const maxVDev = Math.max(devVR, devVS, devVT);
  const vur = vAvg > 0 ? (maxVDev / vAvg) * 100 : 0;

  let vStatus: 'NORMAL' | 'WARNING' | 'CRITICAL' = 'NORMAL';
  if (vur > 3.0) vStatus = 'CRITICAL';
  else if (vur > 1.5) vStatus = 'WARNING';

  // Current
  const iAvg = (ir + is + it) / 3;
  const devIR = Math.abs(ir - iAvg);
  const devIS = Math.abs(is - iAvg);
  const devIT = Math.abs(it - iAvg);
  const maxIDev = Math.max(devIR, devIS, devIT);
  const cur = iAvg > 0 ? (maxIDev / iAvg) * 100 : 0;

  let iStatus: 'NORMAL' | 'WARNING' | 'CRITICAL' = 'NORMAL';
  if (cur > 10.0) iStatus = 'CRITICAL';
  else if (cur > 5.0) iStatus = 'WARNING';

  return {
    vAvg: +vAvg.toFixed(1),
    maxVDev: +maxVDev.toFixed(2),
    vur: +vur.toFixed(2),
    vStatus,
    iAvg: +iAvg.toFixed(1),
    maxIDev: +maxIDev.toFixed(2),
    cur: +cur.toFixed(2),
    iStatus,
  };
}

/**
 * 2. Kalkulasi IEEE C57.91 Transformer Thermal Aging
 * Menggunakan rumus Arrhenius penuaan isolasi termal trafo mineral oil
 */
export function calculateTransformerAging(
  maxBusbarTemp: number,
  roomTemp: number
): TransformerAgingResult {
  // Estimasi Hotspot Winding = Max Busbar + Gradien Internal (~15°C)
  const hotSpotTemp = Math.max(maxBusbarTemp + 12.5, roomTemp + 25.0);

  // IEEE C57.91 Relative Aging Rate Formula:
  // FAA = exp( (15000 / 383) - (15000 / (theta_H + 273)) )
  // 383 Kelvin = 110°C (Reference continuous operating temperature)
  const thetaK = hotSpotTemp + 273.15;
  const exponent = (15000.0 / 383.15) - (15000.0 / thetaK);
  const agingFactor = Math.exp(exponent);

  // Standar desain usia trafo PLN: 180,000 jam (~20.55 tahun) pada FAA = 1.0
  // Normal loss of life = (100% / 180000 jam) * 24 jam = 0.0133% per hari
  const baseLossPerDay = 100.0 / (180000.0 / 24.0);
  const lossOfLifePercentPerDay = baseLossPerDay * agingFactor;

  // Estimasi sisa umur operasional trafo jika beroperasi terus pada suhu ini
  const nominalDesignYears = 25.0;
  const estimatedRemainingYears = agingFactor > 0 ? Math.min(30.0, nominalDesignYears / agingFactor) : 30.0;

  let status: 'EXCELLENT' | 'NORMAL' | 'DEGRADED' | 'CRITICAL' = 'NORMAL';
  if (agingFactor <= 0.5) status = 'EXCELLENT';
  else if (agingFactor <= 1.2) status = 'NORMAL';
  else if (agingFactor <= 2.5) status = 'DEGRADED';
  else status = 'CRITICAL';

  return {
    hotSpotTemp: +hotSpotTemp.toFixed(1),
    agingFactor: +agingFactor.toFixed(3),
    lossOfLifePercentPerDay: +lossOfLifePercentPerDay.toFixed(4),
    estimatedRemainingYears: +estimatedRemainingYears.toFixed(1),
    status,
  };
}

/**
 * 3. Kalkulasi Rugi-Rugi Teknis (Losses Arus Netral & Finansial)
 */
export function calculateTechnicalLosses(
  ir: number,
  is: number,
  it: number,
  neutralResistanceOhm: number = 0.18,
  tariffPerKwh: number = 1444.70
): TechnicalLossResult {
  // Estimasi arus netral IN akibat ketidakseimbangan fasa
  // IN = sqrt(IR^2 + IS^2 + IT^2 - (IR*IS + IS*IT + IT*IR))
  const term1 = ir * ir + is * is + it * it;
  const term2 = ir * is + is * it + it * ir;
  const inVal = Math.sqrt(Math.max(0, term1 - term2));

  // Daya rugi-rugi di kawat netral (kW) = I_N^2 * R_N / 1000
  const powerLossKW = (inVal * inVal * neutralResistanceOhm) / 1000.0;

  // Estimasi energi hilang per bulan (30 hari x 24 jam)
  const monthlyLossKWh = powerLossKW * 24.0 * 30.0;

  // Estimasi kerugian finansial PLN (Rupiah/bulan)
  const monthlyCostIDR = monthlyLossKWh * tariffPerKwh;

  return {
    neutralCurrent: +inVal.toFixed(2),
    powerLossKW: +powerLossKW.toFixed(3),
    monthlyLossKWh: +monthlyLossKWh.toFixed(1),
    monthlyCostIDR: Math.round(monthlyCostIDR),
  };
}

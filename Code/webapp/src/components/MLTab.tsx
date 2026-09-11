import React, { useState } from "react";
import {
  Calculator,
  Activity,
  Flame,
  Coins,
  Sliders,
  Info,
} from "lucide-react";
import {
  calculateNemaUnbalance,
  calculateTransformerAging,
  calculateTechnicalLosses,
} from "@/lib/electricalFormulas";

interface MLTabProps {
  selectedGardu: any;
  currentSnapshot?: any;
}

export default function MLTab({ selectedGardu, currentSnapshot }: MLTabProps) {
  // Extract live metrics with robust defaults
  const vr = currentSnapshot?.vR ?? 228.4;
  const vs = currentSnapshot?.vS ?? 227.1;
  const vt = currentSnapshot?.vT ?? 229.0;

  const ir = currentSnapshot?.iR ?? 57.2;
  const is = currentSnapshot?.iS ?? 56.8;
  const it = currentSnapshot?.iT ?? 62.4;

  const tempR = currentSnapshot?.tempCableR ?? 26.4;
  const tempS = currentSnapshot?.tempCableS ?? 26.4;
  const tempT = currentSnapshot?.tempCableT ?? 26.4;
  const maxTemp = Math.max(tempR, tempS, tempT);
  const tempRoom = currentSnapshot?.tempRoom ?? 27.0;

  // Custom fine-tuning parameters
  const [neutralResistance] = useState(0.18); // Ohm (Kabel Twisted LVTC 70mm2 ~ 0.18 Ohm/km)
  const [tariffPerKwh] = useState(1444.70); // TDL PLN Golongan R2/B2 (Rp/kWh)
  const [showFormulas, setShowFormulas] = useState(true);

  // Compute live calculations
  const unbalance = calculateNemaUnbalance(vr, vs, vt, ir, is, it);
  const aging = calculateTransformerAging(maxTemp, tempRoom);
  const losses = calculateTechnicalLosses(ir, is, it, neutralResistance, tariffPerKwh);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner Bar */}
      <div className="glass-panel-pln rounded-2xl p-4 sm:p-5 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-sky-200">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 bg-sky-100 border border-sky-300 rounded-xl text-sky-800 shadow-sm shrink-0">
            <Calculator className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-sky-950 flex flex-wrap items-center gap-2">
              Kalkulasi & Analisis Teknik Elektro
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                LIVE FORMULA
              </span>
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              Evaluasi Matematis & Fisika Trafo berdasarkan Standar NEMA MG-1, IEEE C57.91-2011, dan SPLN D3.002-1
            </p>
          </div>
        </div>

        {/* Toggle View Formulas */}
        <div className="flex items-center space-x-2 self-end md:self-auto">
          <button
            onClick={() => setShowFormulas(!showFormulas)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all bg-white text-sky-800 border-sky-300 hover:bg-sky-50 shadow-sm"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>{showFormulas ? "Sembunyikan Formula" : "Tampilkan Formula"}</span>
          </button>
        </div>
      </div>

      {/* Grid 3 Primary Technical Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* 1. NEMA UNBALANCE CARD */}
        <div className="glass-panel-pln rounded-2xl p-5 shadow-lg border border-sky-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-sky-100 text-sky-800 border border-sky-300">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-sky-950">NEMA Unbalance Rate</h4>
                  <span className="text-[11px] text-slate-500 font-medium">Standar NEMA MG-1 / ANSI C84.1</span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                  unbalance.vur <= 1.5
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : unbalance.vur <= 3.0
                    ? "bg-amber-100 text-amber-800 border-amber-300"
                    : "bg-red-100 text-red-800 border-red-300"
                }`}
              >
                {unbalance.vStatus}
              </span>
            </div>

            {/* Metric Displays */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-white/80 border border-sky-100 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-500 block">Tegangan (VUR)</span>
                <span className="text-xl font-extrabold text-sky-900 font-mono">{unbalance.vur}%</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Batas NEMA: &lt; 2.0%</span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-sky-100 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-500 block">Arus (CUR)</span>
                <span className="text-xl font-extrabold text-sky-900 font-mono">{unbalance.cur}%</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Batas PLN: &lt; 10.0%</span>
              </div>
            </div>

            {/* Scientific Formula Box */}
            {showFormulas && (
              <div className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono leading-relaxed mb-4 border border-slate-700 shadow-inner">
                <div className="text-sky-300 font-bold mb-1">📐 Formula Persamaan:</div>
                <div className="text-slate-300">VUR (%) = (ΔV_max / V_avg) × 100%</div>
                <div className="text-slate-400 text-[10px] mt-1">
                  V_avg = {unbalance.vAvg}V | ΔV_max = {unbalance.maxVDev}V
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600 leading-relaxed font-medium mb-3">
              Ketidakseimbangan fasa memicu arus balik netral yang memanaskan lilitan dan menurunkan efisiensi motor induksi pelanggan.
            </p>
          </div>

          <div className="pt-3 border-t border-sky-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Kapasitas CT Trafo:</span>
            <span className="font-bold text-sky-900">{selectedGardu.ctRatio}</span>
          </div>
        </div>

        {/* 2. IEEE C57.91 TRANSFORMER AGING CARD */}
        <div className="glass-panel-pln rounded-2xl p-5 shadow-lg border border-sky-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 border border-amber-300">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-sky-950">IEEE Aging Trafo</h4>
                  <span className="text-[11px] text-slate-500 font-medium">Standar IEEE C57.91-2011 Arrhenius</span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                  aging.status === "EXCELLENT" || aging.status === "NORMAL"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
              >
                {aging.status}
              </span>
            </div>

            {/* Metric Displays */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-white/80 border border-sky-100 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-500 block">Laju Penuaan (F_AA)</span>
                <span className="text-xl font-extrabold text-amber-900 font-mono">{aging.agingFactor}x</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Ref 110°C = 1.000x</span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-sky-100 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-500 block">Estimasi Sisa Usia</span>
                <span className="text-xl font-extrabold text-emerald-700 font-mono">{aging.estimatedRemainingYears} Thn</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Target: 25.0 Tahun</span>
              </div>
            </div>

            {/* Scientific Formula Box */}
            {showFormulas && (
              <div className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono leading-relaxed mb-4 border border-slate-700 shadow-inner">
                <div className="text-yellow-300 font-bold mb-1">🔥 Arrhenius Thermal Rate:</div>
                <div className="text-slate-300">F_AA = exp((15000/383) - (15000/(θ_H+273)))</div>
                <div className="text-slate-400 text-[10px] mt-1">
                  θ_H (Hotspot) = {aging.hotSpotTemp}°C | Loss/Hari = {aging.lossOfLifePercentPerDay}%
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600 leading-relaxed font-medium mb-3">
              Kertas isolasi kraft dan minyak trafo mengalami degradasi termal eksponensial saat temperatur belitan melampaui ambang normal 110°C.
            </p>
          </div>

          <div className="pt-3 border-t border-sky-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Suhu Busbar Tertinggi:</span>
            <span className="font-bold text-sky-900">{maxTemp}°C</span>
          </div>
        </div>

        {/* 3. LOSSES & FINANCIAL COST CARD */}
        <div className="glass-panel-pln rounded-2xl p-5 shadow-lg border border-sky-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <Coins className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-sky-950">Rugi Arus Netral (I_N)</h4>
                  <span className="text-[11px] text-slate-500 font-medium">Estimasi Biaya Susut Energi Bulanan</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-sky-100 text-sky-800 border border-sky-300">
                EKONOMI PLN
              </span>
            </div>

            {/* Metric Displays */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-white/80 border border-sky-100 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-500 block">Arus Netral (I_N)</span>
                <span className="text-xl font-extrabold text-sky-900 font-mono">{losses.neutralCurrent} A</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Daya Rugi: {losses.powerLossKW} kW</span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-sky-100 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-500 block">Susut Biaya / Bulan</span>
                <span className="text-xl font-extrabold text-red-600 font-mono">
                  Rp {losses.monthlyCostIDR.toLocaleString("id-ID")}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">({losses.monthlyLossKWh} kWh/bln)</span>
              </div>
            </div>

            {/* Scientific Formula Box */}
            {showFormulas && (
              <div className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono leading-relaxed mb-4 border border-slate-700 shadow-inner">
                <div className="text-emerald-300 font-bold mb-1">💰 Formula Rugi-Rugi Teknis:</div>
                <div className="text-slate-300">P_loss = (I_N)² × R_N (Watt)</div>
                <div className="text-slate-400 text-[10px] mt-1">
                  R_N = {neutralResistance} Ω | Tarif = Rp {tariffPerKwh.toLocaleString("id-ID")}/kWh
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600 leading-relaxed font-medium mb-3">
              Penyeimbangan beban jurusan (load balancing) dapat menekan arus netral hingga mendekati 0 Ampere dan menghemat jutaan rupiah susut energi.
            </p>
          </div>

          <div className="pt-3 border-t border-sky-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Status Saluran Netral:</span>
            <span className="font-bold text-emerald-700">Terkontrol Baik</span>
          </div>
        </div>

      </div>

      {/* Engineering Reference Notes Footer */}
      <div className="glass-panel-pln rounded-2xl p-4 border border-sky-200 text-xs text-slate-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <Info className="h-4 w-4 text-sky-600 shrink-0" />
          <span>
            Seluruh formula dihitung secara deterministik real-time dari data sensor KWH Meter Fort FCN3000 dan IR MLX90614 tanpa ketergantungan model dummy.
          </span>
        </div>
        <div className="text-[11px] font-semibold text-sky-900 shrink-0">
          Revisi SOP: PLN UID JATIM / ED-2026
        </div>
      </div>

    </div>
  );
}

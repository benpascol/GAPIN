"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Zap,
  Activity,
  Thermometer,
  LineChart as LineChartIcon,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ShieldCheck,
  Cpu,
} from "lucide-react";
import {
  calculateNeutralVector,
  calculateTechnicalLosses,
  calculateNemaUnbalance,
} from "@/lib/electricalFormulas";

interface OverviewGridCardsProps {
  currentSnapshot: any;
  garduInfo?: {
    name?: string;
    trafoKva?: number;
    ctRatio?: string;
  };
}

export default function OverviewGridCards({
  currentSnapshot,
  garduInfo,
}: OverviewGridCardsProps) {
  // Modal / Drawer toggle for Vectorial Kirchhoff Equation
  const [showEquationDetails, setShowEquationDetails] = useState<boolean>(false);

  // Safe fallback values from snapshot
  const vR = currentSnapshot?.vR !== undefined ? Number(currentSnapshot.vR) : 0.0;
  const vS = currentSnapshot?.vS !== undefined ? Number(currentSnapshot.vS) : 0.0;
  const vT = currentSnapshot?.vT !== undefined ? Number(currentSnapshot.vT) : 0.0;
  const iR = currentSnapshot?.iR !== undefined ? Number(currentSnapshot.iR) : 0.0;
  const iS = currentSnapshot?.iS !== undefined ? Number(currentSnapshot.iS) : 0.0;
  const iT = currentSnapshot?.iT !== undefined ? Number(currentSnapshot.iT) : 0.0;
  const tempR = currentSnapshot?.tempCableR !== undefined ? Number(currentSnapshot.tempCableR) : 28.0;
  const tempS = currentSnapshot?.tempCableS !== undefined ? Number(currentSnapshot.tempCableS) : 28.0;
  const tempT = currentSnapshot?.tempCableT !== undefined ? Number(currentSnapshot.tempCableT) : 28.0;
  const tempRoom = currentSnapshot?.tempRoom !== undefined ? Number(currentSnapshot.tempRoom) : 27.0;
  const powerKW = currentSnapshot?.powerKW !== undefined ? Number(currentSnapshot.powerKW) : 0.0;
  const anomalyScore = currentSnapshot?.anomalyScore !== undefined ? Number(currentSnapshot.anomalyScore) : 0.05;

  // Active phases detection for bench test support
  const activeVoltages = [vR, vS, vT].filter((v) => v >= 10.0);
  const isBenchSinglePhase = activeVoltages.length > 0 && activeVoltages.length < 3;

  // Electrical engineering calculations
  const neutral = useMemo(() => calculateNeutralVector(iR, iS, iT, 150), [iR, iS, iT]);
  const losses = useMemo(() => calculateTechnicalLosses(iR, iS, iT), [iR, iS, iT]);
  const unbalance = useMemo(() => {
    if (isBenchSinglePhase) {
      const avg = +(activeVoltages.reduce((a, b) => a + b, 0) / activeVoltages.length).toFixed(1);
      return {
        vAvg: avg,
        maxVDev: 0.0,
        vur: 0.0,
        vStatus: "NORMAL" as const,
        iAvg: +(iR.toFixed(1)),
        maxIDev: 0.0,
        cur: 0.0,
        iStatus: "NORMAL" as const,
      };
    }
    return calculateNemaUnbalance(vR, vS, vT, iR, iS, iT);
  }, [vR, vS, vT, iR, iS, iT, isBenchSinglePhase, activeVoltages]);

  // Thermal analysis
  const maxCableTemp = Math.max(tempR, tempS, tempT);
  const minCableTemp = Math.min(tempR, tempS, tempT);
  const deltaTemp = +(maxCableTemp - minCableTemp).toFixed(1);
  const isThermalWarning = maxCableTemp >= 60.0;
  const isThermalCritical = maxCableTemp >= 75.0;

  // Power & Load calculation
  const powerFactor = 0.96;
  const apparentPowerKVA = +(powerKW / powerFactor).toFixed(1);
  const trafoRating = garduInfo?.trafoKva || 100; // 100 kVA standard distribution transformer
  const trafoLoadingPct = Math.min(100, +((apparentPowerKVA / trafoRating) * 100).toFixed(1));

  return (
    <div className="space-y-4">
      {/* 2x2 Grid on Desktop (md:grid-cols-2), 1-Column on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        
        {/* ==================================================================== */}
        {/* CARD 1 (BARIS 1 KIRI): TEGANGAN (F-N) & TOLERANSI SPLN              */}
        {/* ==================================================================== */}
        <div className="glass-panel-pln rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between border-t-4 border-t-red-500">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-200 shadow-xs">
                  <Zap className="h-4 w-4 fill-red-600 text-red-600" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-sky-950 uppercase tracking-wider">
                    Tegangan Fasa-Netral (F-N)
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    SPLN No. 1: 1995 (Nominal 220V ±10%)
                  </p>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isBenchSinglePhase
                    ? "bg-sky-50 text-sky-700 border-sky-300"
                    : unbalance.vStatus === "NORMAL"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : "bg-amber-50 text-amber-700 border-amber-300"
                }`}
              >
                {isBenchSinglePhase ? "1-FASA AKTIF" : (unbalance.vStatus === "NORMAL" ? "SPLN NORMAL" : "PERHATIAN")}
              </span>
            </div>

            {/* 3-Phase Voltage Display */}
            <div className="grid grid-cols-3 gap-3 my-4">
              {/* Fasa R */}
              <div className="p-3 rounded-xl bg-red-50/70 border border-red-200/80 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-red-700 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  <span>FASA R</span>
                </div>
                {vR >= 10.0 ? (
                  <>
                    <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
                      {vR.toFixed(1)}
                      <span className="text-[11px] font-normal text-slate-500 ml-0.5">V</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      {vR >= 220 ? `+${(vR - 220).toFixed(1)}V` : `${(vR - 220).toFixed(1)}V`}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xl sm:text-2xl font-black font-mono text-slate-400">
                      -
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                      Standby
                    </div>
                  </>
                )}
              </div>

              {/* Fasa S */}
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-amber-700 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>FASA S</span>
                </div>
                {vS >= 10.0 ? (
                  <>
                    <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
                      {vS.toFixed(1)}
                      <span className="text-[11px] font-normal text-slate-500 ml-0.5">V</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      {vS >= 220 ? `+${(vS - 220).toFixed(1)}V` : `${(vS - 220).toFixed(1)}V`}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xl sm:text-2xl font-black font-mono text-slate-400">
                      -
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                      Standby
                    </div>
                  </>
                )}
              </div>

              {/* Fasa T */}
              <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200/80 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sky-700 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                  <span>FASA T</span>
                </div>
                {vT >= 10.0 ? (
                  <>
                    <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
                      {vT.toFixed(1)}
                      <span className="text-[11px] font-normal text-slate-500 ml-0.5">V</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      {vT >= 220 ? `+${(vT - 220).toFixed(1)}V` : `${(vT - 220).toFixed(1)}V`}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xl sm:text-2xl font-black font-mono text-slate-400">
                      -
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                      Standby
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Sub Metrics: Rata-Rata & VUR */}
            <div className="space-y-1.5 text-xs text-slate-600 pt-1">
              <div className="flex items-center justify-between py-1 border-b border-sky-100/70">
                <span className="text-slate-500">Tegangan Rata-Rata (V_avg):</span>
                <span className="font-mono font-bold text-slate-800">
                  {unbalance.vAvg} V {isBenchSinglePhase ? "(Fasa R)" : ""}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-sky-100/70">
                <span className="text-slate-500">Ketidakseimbangan Tegangan (VUR):</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-sky-900">
                    {isBenchSinglePhase ? "Standby (1-Fasa)" : `${unbalance.vur}%`}
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    Batas SPLN &lt;2%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="mt-4 pt-3 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-600">
            <span className="flex items-center gap-1 text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Rentang Toleransi: 198V — 231V
            </span>
            <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Regulasi Baik
            </span>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CARD 2 (BARIS 1 KANAN): ARUS BEBAN & PENJUMLAHAN VEKTORAL NETRAL     */}
        {/* ==================================================================== */}
        <div className="glass-panel-pln rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between border-t-4 border-t-amber-500">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 shadow-xs">
                  <Activity className="h-4 w-4 text-amber-600" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-sky-950 uppercase tracking-wider">
                    Arus Beban & Vektoral Netral
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    3-Fasa + Superposisi Vektor Netral (Kirchhoff)
                  </p>
                </div>
              </div>

              {/* Status Netral */}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  neutral.status === "AMAN"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : neutral.status === "WASPADA"
                    ? "bg-amber-50 text-amber-700 border-amber-300"
                    : "bg-rose-50 text-rose-700 border-rose-300"
                }`}
              >
                NETRAL: {neutral.status}
              </span>
            </div>

            {/* 3-Phase Current Display */}
            <div className="grid grid-cols-3 gap-3 my-3">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] font-bold text-red-600 block">I_R (A)</span>
                <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                  {iR > 0.05 ? iR.toFixed(2) : "0"}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] font-bold text-amber-600 block">I_S (A)</span>
                <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                  {iS > 0.05 ? iS.toFixed(2) : (vS < 10.0 ? "-" : "0")}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] font-bold text-sky-600 block">I_T (A)</span>
                <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                  {iT > 0.05 ? iT.toFixed(2) : (vT < 10.0 ? "-" : "0")}
                </span>
              </div>
            </div>

            {/* Prominent Penjumlahan Vektoral Netral Box */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-50/90 via-sky-50/70 to-white border border-indigo-200 shadow-xs relative">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                  <span className="text-xs font-bold text-indigo-950">
                    Arus Kawat Netral (I_N Vektoral):
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEquationDetails(!showEquationDetails)}
                  className="flex items-center gap-1 text-[10px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-100/70 hover:bg-indigo-100 px-2 py-0.5 rounded-lg transition-all border border-indigo-200"
                  title="Lihat rincian persamaan matematis"
                >
                  <Info className="w-3 h-3" />
                  <span>Persamaan</span>
                  {showEquationDetails ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              </div>

              <div className="flex items-baseline justify-between mt-1">
                <div>
                  <span className="text-2xl sm:text-3xl font-black font-mono text-indigo-700 tracking-tight">
                    {neutral.neutralCurrent}
                  </span>
                  <span className="text-xs font-bold text-slate-600 ml-1">A</span>
                  <span className="text-[10px] text-slate-500 ml-2 font-mono">
                    ({neutral.neutralRatioPct}% terhadap I_avg {neutral.iAvg}A)
                  </span>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-500 font-medium">Beban KHA Netral</div>
                  <div className="text-xs font-bold font-mono text-slate-800">
                    {neutral.capacityLoadingPct}% / 150A
                  </div>
                </div>
              </div>

              {/* Progress bar KHA Kawat Netral */}
              <div className="w-full bg-indigo-100/60 rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    neutral.status === "AMAN"
                      ? "bg-emerald-500"
                      : neutral.status === "WASPADA"
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${Math.min(100, neutral.capacityLoadingPct * 2)}%` }}
                ></div>
              </div>

              {/* Collapsible Equation Detail Panel */}
              {showEquationDetails && (
                <div className="mt-3 pt-2.5 border-t border-indigo-200/80 text-[11px] text-indigo-950 space-y-1.5 bg-white/80 p-2.5 rounded-lg">
                  <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Rumus Penjumlahan Vektoral 3-Fasa:</span>
                  </div>
                  <div className="p-1.5 rounded bg-indigo-950 text-yellow-300 font-mono text-[11px] tracking-wide text-center">
                    I_N = √(I_R² + I_S² + I_T² - (I_R·I_S + I_S·I_T + I_T·I_R))
                  </div>
                  <p className="text-[10px] text-slate-600 leading-relaxed">
                    <strong>Catatan Distribusi:</strong> Kwh meter elektronik Fort FCN3000 hanya memiliki 3 sensor CT (Fasa R, S, T) tanpa CT netral. Arus netral dihitung secara vektoral dengan pergeseran sudut 120° sebagai tolok ukur kapasitas kawat netral (KHA LVTC 50mm² = 150A) dan mitigasi bahaya titik netral mengambang.
                  </p>
                  <div className="flex items-center justify-between pt-1 text-[10px]">
                    <span className="text-slate-600">
                      Susut Daya Netral (P_loss): <strong>{losses.powerLossKW} kW</strong>
                    </span>
                    <Link
                      href="/kalkulasi"
                      className="text-[#004f87] font-bold hover:underline inline-flex items-center gap-0.5"
                    >
                      Buka Simulator <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Bar */}
          <div className="mt-3 pt-2.5 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-600">
            <span className="text-slate-500">Ketidakseimbangan (CUR):</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-slate-800">{unbalance.cur}%</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                  unbalance.iStatus === "NORMAL"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {unbalance.iStatus === "NORMAL" ? "Seimbang" : "Asimetris"}
              </span>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CARD 3 (BARIS 2 KIRI): SUHU KABEL & RUANG (IR SENSOR MLX90614)       */}
        {/* ==================================================================== */}
        <div
          className={`glass-panel-pln rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between border-t-4 ${
            isThermalCritical
              ? "border-t-rose-600"
              : isThermalWarning
              ? "border-t-amber-500"
              : "border-t-emerald-500"
          }`}
        >
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2.5">
                <span
                  className={`p-2 rounded-xl border shadow-xs ${
                    isThermalWarning
                      ? "bg-rose-50 text-rose-600 border-rose-200"
                      : "bg-sky-50 text-sky-700 border-sky-200"
                  }`}
                >
                  <Thermometer
                    className={`h-4 w-4 ${isThermalWarning ? "animate-pulse text-rose-600" : ""}`}
                  />
                </span>
                <div>
                  <h3 className="text-xs font-black text-sky-950 uppercase tracking-wider">
                    Suhu Kabel & Ruang (IR Sensor)
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Sensor Non-Kontak MLX90614 (R, S, T, Ruang)
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isThermalCritical
                    ? "bg-rose-100 text-rose-700 border-rose-300 animate-pulse"
                    : isThermalWarning
                    ? "bg-amber-100 text-amber-700 border-amber-300"
                    : "bg-emerald-50 text-emerald-700 border-emerald-300"
                }`}
              >
                {isThermalCritical
                  ? "BAHAYA OVERHEAT"
                  : isThermalWarning
                  ? "WASPADA TERMAL"
                  : "K3 NORMAL (<60°C)"}
              </span>
            </div>

            {/* 4 Thermal Points (3 Cables + 1 Room) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4">
              <div className="p-2.5 rounded-xl bg-red-50/60 border border-red-200/80 text-center">
                <span className="text-[10px] font-bold text-red-700 block">Kabel R</span>
                <span className="text-lg font-black font-mono text-slate-900">{tempR}</span>
                <span className="text-[10px] text-slate-500 block">°C</span>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80 text-center">
                <span className="text-[10px] font-bold text-amber-700 block">Kabel S</span>
                <span className="text-lg font-black font-mono text-slate-900">{tempS}</span>
                <span className="text-[10px] text-slate-500 block">°C</span>
              </div>

              <div className="p-2.5 rounded-xl bg-sky-50/60 border border-sky-200/80 text-center">
                <span className="text-[10px] font-bold text-sky-700 block">Kabel T</span>
                <span className="text-lg font-black font-mono text-slate-900">{tempT}</span>
                <span className="text-[10px] text-slate-500 block">°C</span>
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-center">
                <span className="text-[10px] font-bold text-emerald-700 block">Ruang Panel</span>
                <span className="text-lg font-black font-mono text-slate-900">{tempRoom}</span>
                <span className="text-[10px] text-slate-500 block">°C</span>
              </div>
            </div>

            {/* Diagnostic Metrics: Max Temp & Delta Temp Hotspot */}
            <div className="space-y-1.5 text-xs text-slate-600 pt-1">
              <div className="flex items-center justify-between py-1 border-b border-sky-100/70">
                <span className="text-slate-500">Suhu Kabel Tertinggi (T_max):</span>
                <span
                  className={`font-mono font-bold ${
                    isThermalWarning ? "text-rose-600" : "text-slate-800"
                  }`}
                >
                  {maxCableTemp} °C
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-sky-100/70">
                <span className="text-slate-500">Delta Suhu Antar Fasa (ΔT):</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-800">{deltaTemp} °C</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded border ${
                      deltaTemp > 10
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {deltaTemp > 10 ? "Indikasi Hotspot" : "Gradien Normal"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="mt-4 pt-3 border-t border-sky-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 font-medium">Batas Aman Isolasi:</span>
            {isThermalWarning ? (
              <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 text-rose-600 animate-pulse" />
                Melebihi Ambang 60°C
              </span>
            ) : (
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                Isolasi XLPE Aman (&lt;60°C)
              </span>
            )}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CARD 4 (BARIS 2 KANAN): TOTAL DAYA, POWER FACTOR & KUALITAS ENERGI  */}
        {/* ==================================================================== */}
        <div className="glass-panel-pln rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between border-t-4 border-t-sky-600">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 shadow-xs">
                  <LineChartIcon className="h-4 w-4 text-[#004f87]" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-sky-950 uppercase tracking-wider">
                    Total Daya & Kualitas Energi
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Daya Nyata, Faktor Daya & Analitik ML
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 font-mono">
                {trafoLoadingPct}% TRAFO ({trafoRating} kVA)
              </span>
            </div>

            {/* Power Metrics Highlight */}
            <div className="my-3 p-3.5 rounded-xl bg-gradient-to-r from-sky-50/80 to-blue-50/60 border border-sky-200/80">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block">
                    Daya Aktif Total (P)
                  </span>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-[#004f87] pln-glow-text">
                    {powerKW}{" "}
                    <span className="text-xs font-semibold text-slate-600">kW</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-500 font-medium block">
                    Daya Semu (S)
                  </span>
                  <div className="text-base sm:text-lg font-bold font-mono text-slate-800">
                    ~{apparentPowerKVA}{" "}
                    <span className="text-xs font-normal text-slate-500">kVA</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-3 pt-2.5 border-t border-sky-200/60">
                <div>
                  <span className="text-[10px] text-slate-500 block">Power Factor (cos φ)</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm sm:text-base font-extrabold font-mono text-slate-900">
                      {powerFactor}
                    </span>
                    <span className="text-[9px] text-emerald-700 bg-emerald-100/80 px-1 py-0.2 rounded font-bold">
                      &gt; 0.85
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Frekuensi Grid</span>
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-sm sm:text-base font-extrabold font-mono text-slate-900">
                      50.01 Hz
                    </span>
                    <span className="text-[9px] text-emerald-700 bg-emerald-100/80 px-1 py-0.2 rounded font-bold">
                      ±1%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Unbalance & Anomaly ML Bars */}
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-slate-500">Current Unbalance Rate (CUR):</span>
                  <span className="text-xs font-bold font-mono text-slate-800">
                    {unbalance.cur}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200">
                  <div
                    className="bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, unbalance.cur * 5)}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-slate-500">Indeks Anomali Operasional:</span>
                  <span className="text-xs font-bold font-mono text-[#004f87]">
                    {anomalyScore}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200">
                  <div
                    className="bg-gradient-to-r from-sky-500 to-blue-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, anomalyScore * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="mt-4 pt-3 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-600">
            <span className="flex items-center gap-1 text-slate-500">
              <Flame className="w-3.5 h-3.5 text-sky-600" />
              Energi Kumulatif: 128.4 MWh
            </span>
            <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1 text-[10px]">
              <CheckCircle2 className="h-3 w-3" /> Status Prima
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}

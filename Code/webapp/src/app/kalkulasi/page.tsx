"use client";

import React, { useState, useMemo } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import {
  calculateNemaUnbalance,
  calculateTransformerAging,
  calculateTechnicalLosses,
  calculateNeutralVector,
} from "@/lib/electricalFormulas";
import {
  Calculator,
  Activity,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign,
  TrendingDown,
  Info,
  BookOpen,
} from "lucide-react";

export default function KalkulasiPage() {
  const { currentData, selectedGardu, isLive } = useTelemetry();

  // Mode: Realtime Telemetry vs What-If Simulator
  const [simulatorMode, setSimulatorMode] = useState(false);
  const [selectedKva, setSelectedKva] = useState<number>(selectedGardu?.trafoKva || 100);

  // Simulator Sliders State
  const [simVR, setSimVR] = useState<number>(228.0);
  const [simVS, setSimVS] = useState<number>(226.5);
  const [simVT, setSimVT] = useState<number>(229.5);
  const [simIR, setSimIR] = useState<number>(65.0);
  const [simIS, setSimIS] = useState<number>(45.0);
  const [simIT, setSimIT] = useState<number>(55.0);
  const [simMaxTemp, setSimMaxTemp] = useState<number>(48.0);
  const [simRoomTemp, setSimRoomTemp] = useState<number>(32.0);

  // Active inputs depending on mode (zero-safe)
  const activeVR = simulatorMode ? simVR : (currentData?.vR !== undefined ? Number(currentData.vR) : 0.0);
  const activeVS = simulatorMode ? simVS : (currentData?.vS !== undefined ? Number(currentData.vS) : 0.0);
  const activeVT = simulatorMode ? simVT : (currentData?.vT !== undefined ? Number(currentData.vT) : 0.0);
  const activeIR = simulatorMode ? simIR : (currentData?.iR !== undefined ? Number(currentData.iR) : 0.0);
  const activeIS = simulatorMode ? simIS : (currentData?.iS !== undefined ? Number(currentData.iS) : 0.0);
  const activeIT = simulatorMode ? simIT : (currentData?.iT !== undefined ? Number(currentData.iT) : 0.0);
  const activeMaxTemp = simulatorMode
    ? simMaxTemp
    : Math.max(
        currentData?.tempCableR !== undefined ? Number(currentData.tempCableR) : 28.0,
        currentData?.tempCableS !== undefined ? Number(currentData.tempCableS) : 28.0,
        currentData?.tempCableT !== undefined ? Number(currentData.tempCableT) : 28.0
      );
  const activeRoomTemp = simulatorMode
    ? simRoomTemp
    : (currentData?.tempRoom !== undefined ? Number(currentData.tempRoom) : 27.0);

  // Bench test single-phase detection
  const activeVoltages = [activeVR, activeVS, activeVT].filter((v) => v >= 10.0);
  const isBenchSinglePhase = activeVoltages.length > 0 && activeVoltages.length < 3;

  // Run Standard Engineering Calculations
  const unbalance = useMemo(() => {
    if (isBenchSinglePhase) {
      const avg = +(activeVoltages.reduce((a, b) => a + b, 0) / activeVoltages.length).toFixed(1);
      return {
        vAvg: avg,
        maxVDev: 0.0,
        vur: 0.0,
        vStatus: "NORMAL" as const,
        iAvg: +activeIR.toFixed(1),
        maxIDev: 0.0,
        cur: 0.0,
        iStatus: "NORMAL" as const,
      };
    }
    return calculateNemaUnbalance(activeVR, activeVS, activeVT, activeIR, activeIS, activeIT);
  }, [activeVR, activeVS, activeVT, activeIR, activeIS, activeIT, isBenchSinglePhase, activeVoltages]);

  const aging = useMemo(
    () => calculateTransformerAging(activeMaxTemp, activeRoomTemp),
    [activeMaxTemp, activeRoomTemp]
  );

  const losses = useMemo(
    () => calculateTechnicalLosses(activeIR, activeIS, activeIT),
    [activeIR, activeIS, activeIT]
  );

  const neutral = useMemo(
    () => calculateNeutralVector(activeIR, activeIS, activeIT, 150),
    [activeIR, activeIS, activeIT]
  );

  // Transformer Loading Calculation based on Selected kVA Rating
  const totalPowerKW = ((activeVR * activeIR + activeVS * activeIS + activeVT * activeIT) * 0.96) / 1000;
  const apparentPowerKVA = +(totalPowerKW / 0.96).toFixed(1);
  const trafoLoadingPct = Math.min(100, +((apparentPowerKVA / selectedKva) * 100).toFixed(1));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#003865] via-[#004f87] to-[#0070b8] text-white shadow-md border-b-2 border-sky-400">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Calculator className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            Modul Analitik Teknik Elektro
          </div>
          <h2 className="text-xl font-black text-white">
            Kalkulasi NEMA Unbalance & IEEE C57.91 Aging Trafo
          </h2>
          <p className="text-xs text-sky-100 mt-0.5">
            Analisis ketidakseimbangan tegangan/arus, degradasi termal isolasi trafo, dan susut rugi kawat netral untuk {selectedGardu.name}.
          </p>
        </div>

        {/* Right Controls: Trafo Rating & Simulator Toggle */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Capacity Selector */}
          <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-xl border border-sky-300/40 text-xs">
            <span className="font-semibold text-sky-100">Trafo:</span>
            <select
              value={selectedKva}
              onChange={(e) => setSelectedKva(Number(e.target.value))}
              className="bg-[#002f54] text-yellow-300 font-bold font-mono px-2 py-0.5 rounded-md border border-sky-300 text-xs focus:outline-hidden cursor-pointer"
            >
              <option value={50}>50 kVA</option>
              <option value={100}>100 kVA (Standar PLN)</option>
              <option value={160}>160 kVA</option>
              <option value={200}>200 kVA</option>
              <option value={250}>250 kVA</option>
              <option value={400}>400 kVA</option>
            </select>
          </div>

          {/* Simulator Toggle */}
          <div className="flex items-center gap-2.5 bg-white/15 px-3 py-1.5 rounded-xl border border-sky-300/40 shrink-0 text-white">
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-yellow-400" />
              Simulator What-If
            </span>
            <button
              onClick={() => {
                if (!simulatorMode) {
                  setSimVR(activeVR > 10 ? activeVR : 228);
                  setSimVS(activeVS > 10 ? activeVS : 227);
                  setSimVT(activeVT > 10 ? activeVT : 229);
                  setSimIR(activeIR > 0 ? activeIR : 55);
                  setSimIS(activeIS > 0 ? activeIS : 48);
                  setSimIT(activeIT > 0 ? activeIT : 62);
                }
                setSimulatorMode(!simulatorMode);
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                simulatorMode ? "bg-yellow-400" : "bg-sky-900/60"
              }`}
              title="Aktifkan mode simulasi slider"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  simulatorMode ? "translate-x-5 bg-slate-950" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Sliders Panel (Visible when simulatorMode is ON) */}
      {simulatorMode && (
        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-[#004f87] uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#004f87]" />
              Kontrol Slider Beban & Suhu Simulasi (What-If Analysis)
            </div>
            <span className="text-[11px] text-[#004f87] bg-sky-50 px-2.5 py-0.5 rounded-lg border border-sky-200 font-medium">
              Ubah nilai slider untuk memprediksi unbalance & degradasi trafo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Arus Fasa Sliders */}
            <div className="space-y-3 bg-sky-50/70 p-3.5 rounded-xl border border-sky-200 text-slate-800">
              <span className="font-bold text-slate-800">Arus Fasa (Ampere)</span>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Fasa R:</span>
                  <span className="font-mono text-[#004f87] font-bold">{simIR} A</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="160"
                  step="1"
                  value={simIR}
                  onChange={(e) => setSimIR(+e.target.value)}
                  className="w-full accent-[#004f87]"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Fasa S:</span>
                  <span className="font-mono text-[#004f87] font-bold">{simIS} A</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="160"
                  step="1"
                  value={simIS}
                  onChange={(e) => setSimIS(+e.target.value)}
                  className="w-full accent-[#004f87]"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Fasa T:</span>
                  <span className="font-mono text-[#004f87] font-bold">{simIT} A</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="160"
                  step="1"
                  value={simIT}
                  onChange={(e) => setSimIT(+e.target.value)}
                  className="w-full accent-[#004f87]"
                />
              </div>
            </div>

            {/* Tegangan Fasa Sliders */}
            <div className="space-y-3 bg-sky-50/70 p-3.5 rounded-xl border border-sky-200 text-slate-800">
              <span className="font-bold text-slate-800">Tegangan Fasa (Volt)</span>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Tegangan R:</span>
                  <span className="font-mono text-[#004f87] font-bold">{simVR} V</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="250"
                  step="0.5"
                  value={simVR}
                  onChange={(e) => setSimVR(+e.target.value)}
                  className="w-full accent-[#004f87]"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Tegangan S:</span>
                  <span className="font-mono text-[#004f87] font-bold">{simVS} V</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="250"
                  step="0.5"
                  value={simVS}
                  onChange={(e) => setSimVS(+e.target.value)}
                  className="w-full accent-[#004f87]"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Tegangan T:</span>
                  <span className="font-mono text-[#004f87] font-bold">{simVT} V</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="250"
                  step="0.5"
                  value={simVT}
                  onChange={(e) => setSimVT(+e.target.value)}
                  className="w-full accent-[#004f87]"
                />
              </div>
            </div>

            {/* Suhu Termal Sliders */}
            <div className="space-y-3 bg-sky-50/70 p-3.5 rounded-xl border border-sky-200 text-slate-800">
              <span className="font-bold text-slate-800">Temperatur (°C)</span>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Maks. Kabel/Busbar:</span>
                  <span className="font-mono text-amber-600 font-bold">{simMaxTemp} °C</span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="110"
                  step="0.5"
                  value={simMaxTemp}
                  onChange={(e) => setSimMaxTemp(+e.target.value)}
                  className="w-full accent-amber-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <span>Suhu Ruangan Gardu:</span>
                  <span className="font-mono text-amber-600 font-bold">{simRoomTemp} °C</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="50"
                  step="0.5"
                  value={simRoomTemp}
                  onChange={(e) => setSimRoomTemp(+e.target.value)}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3 Main Result Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: NEMA Unbalance */}
        <div className="p-5 rounded-2xl bg-white border border-sky-200 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#004f87]" />
                <span className="font-bold text-[#004f87] text-sm">NEMA Unbalance Rate</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-sky-50 text-[#004f87] border border-sky-200">
                NEMA MG-1
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-100">
                <div className="text-[11px] text-slate-600">Voltage Unbalance (VUR)</div>
                <div className="text-2xl font-black font-mono text-[#004f87] mt-1">
                  {isBenchSinglePhase ? "Standby" : `${unbalance.vur}%`}
                </div>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isBenchSinglePhase
                      ? "bg-sky-100 text-sky-700 border border-sky-300"
                      : unbalance.vStatus === "NORMAL"
                      ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                      : unbalance.vStatus === "WARNING"
                      ? "bg-amber-100 text-amber-700 border border-amber-300"
                      : "bg-rose-100 text-rose-700 border border-rose-300"
                  }`}
                >
                  {isBenchSinglePhase ? "1-Fasa Aktif (Bench)" : `${unbalance.vStatus} (SPLN < 2%)`}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-100">
                <div className="text-[11px] text-slate-600">Current Unbalance (CUR)</div>
                <div className="text-2xl font-black font-mono text-[#004f87] mt-1">
                  {isBenchSinglePhase ? "Standby" : `${unbalance.cur}%`}
                </div>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isBenchSinglePhase
                      ? "bg-sky-100 text-sky-700 border border-sky-300"
                      : unbalance.iStatus === "NORMAL"
                      ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                      : unbalance.iStatus === "WARNING"
                      ? "bg-amber-100 text-amber-700 border border-amber-300"
                      : "bg-rose-100 text-rose-700 border border-rose-300"
                  }`}
                >
                  {isBenchSinglePhase ? "Standby (0A)" : `${unbalance.iStatus} (Batas 10%)`}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Tegangan Rata-Rata (V_avg):</span>
                <span className="font-mono font-semibold">
                  {unbalance.vAvg} V {isBenchSinglePhase ? "(Fasa R)" : ""}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Arus Rata-Rata (I_avg):</span>
                <span className="font-mono font-semibold">{unbalance.iAvg} A</span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Deviasi Tegangan Maks:</span>
                <span className="font-mono font-semibold">{unbalance.maxVDev} V</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Deviasi Arus Maks:</span>
                <span className="font-mono font-semibold">{unbalance.maxIDev} A</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-xl bg-sky-50 text-[11px] text-slate-700 border border-sky-200">
            Rumus: <code className="text-[#004f87] font-bold font-mono">CUR = (MaxDeviasi / I_avg) × 100%</code>
          </div>
        </div>

        {/* Card 2: IEEE C57.91 Transformer Aging */}
        <div className="p-5 rounded-2xl bg-white border border-sky-200 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <span className="font-bold text-[#004f87] text-sm">Degradasi Termal Trafo</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-sky-50 text-[#004f87] border border-sky-200">
                IEEE C57.91
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-100">
                <div className="text-[11px] text-slate-600">Estimasi Hotspot (θ_H)</div>
                <div className="text-2xl font-black font-mono text-amber-600 mt-1">
                  {aging.hotSpotTemp}°C
                </div>
                <span className="inline-block mt-1 text-[10px] text-slate-500">
                  Ref 110°C (383K)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-100">
                <div className="text-[11px] text-slate-600">Faktor Penuaan (F_AA)</div>
                <div className="text-2xl font-black font-mono text-amber-600 mt-1">
                  {aging.agingFactor}x
                </div>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    aging.status === "EXCELLENT" || aging.status === "NORMAL"
                      ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                      : "bg-rose-100 text-rose-700 border border-rose-300"
                  }`}
                >
                  {aging.status}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Kapasitas & Beban Trafo:</span>
                <span className="font-mono font-semibold text-[#004f87]">
                  {selectedKva} kVA ({trafoLoadingPct}% Terpakai)
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Loss of Life / Hari:</span>
                <span className="font-mono font-semibold text-rose-600">
                  {aging.lossOfLifePercentPerDay}% / hari
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Proyeksi Sisa Umur Trafo:</span>
                <span className="font-mono font-semibold text-emerald-600">
                  ~{aging.estimatedRemainingYears} Tahun
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Baseline Desain PLN:</span>
                <span className="font-mono text-slate-600">180.000 Jam (~20.5 Tahun)</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-xl bg-sky-50 text-[11px] text-slate-700 border border-sky-200">
            Rumus: <code className="text-amber-700 font-bold font-mono">F_AA = exp((15000/383) - (15000/(θ_H+273)))</code>
          </div>
        </div>

        {/* Card 3: Technical Losses & Financial Loss */}
        <div className="p-5 rounded-2xl bg-white border border-sky-200 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-500" />
                <span className="font-bold text-[#004f87] text-sm">Susut Netral & Finansial</span>
              </div>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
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

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-100">
                <div className="text-[11px] text-slate-600">Arus Kawat Netral (I_N)</div>
                <div className="text-2xl font-black font-mono text-rose-600 mt-1">
                  {losses.neutralCurrent} A
                </div>
                <span className="inline-block mt-1 text-[10px] text-slate-500 font-mono">
                  Beban KHA: {neutral.capacityLoadingPct}% / 150A
                </span>
              </div>

              <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-100">
                <div className="text-[11px] text-slate-600">Daya Rugi Netral</div>
                <div className="text-2xl font-black font-mono text-rose-600 mt-1">
                  {losses.powerLossKW} kW
                </div>
                <span className="inline-block mt-1 text-[10px] text-slate-500">
                  R_N = 0.18 Ω
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Energi Hilang / Bulan:</span>
                <span className="font-mono font-semibold text-rose-600">
                  {losses.monthlyLossKWh} kWh/bulan
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-sky-100">
                <span className="text-slate-500">Tarif TTL PLN (B-2/TR):</span>
                <span className="font-mono text-slate-700">Rp 1.444,70 / kWh</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 font-bold">Kerugian Finansial:</span>
                <span className="font-mono font-bold text-rose-600">
                  Rp {losses.monthlyCostIDR.toLocaleString("id-ID")}/bln
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="p-2.5 rounded-xl bg-sky-50 text-[11px] text-slate-700 border border-sky-200">
              Vektoral Kirchhoff: <code className="text-rose-700 font-bold font-mono">I_N = √(I_R² + I_S² + I_T² - (I_R·I_S + I_S·I_T + I_T·I_R))</code>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 text-[10px] text-slate-600 border border-slate-200 leading-tight">
              <strong>Info:</strong> Kwh meter tidak membaca netral langsung. Dihitung secara vektoral untuk membandingkan kapasitas kawat netral (KHA LVTC 50mm² = 150A) & evaluasi susut distribusi <code className="text-rose-600 font-mono">P_loss = I_N² × R_N</code>.
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Knowledge Box */}
      <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#004f87]">
          <BookOpen className="w-4 h-4 text-[#004f87]" />
          Pedoman Interpretasi Standar Operasional PLN
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
          <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200 space-y-1">
            <span className="font-bold text-slate-800">1. NEMA MG-1 & ANSI C84.1</span>
            <p>
              Batas ketidakseimbangan tegangan (VUR) maksimal yang diizinkan PLN adalah 2.0%. Ketidakseimbangan arus (CUR) sebaiknya dijaga di bawah 10% agar arus kawat netral tidak melebihi 20% kapasitas nominal trafo.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200 space-y-1">
            <span className="font-bold text-slate-800">2. IEEE C57.91-2011 Aging Factor</span>
            <p>
              Setiap kenaikan suhu titik panas (hot-spot) sebesar 6°C di atas 110°C akan menggandakan laju degradasi isolasi kertas trafo (F_AA meningkat 2x), memotong umur ekonomis trafo hingga separuhnya.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200 space-y-1">
            <span className="font-bold text-slate-800">3. Mitigasi Susut Teknis Netral</span>
            <p>
              Arus kawat netral yang tinggi akibat fasa jomplang menyebabkan pemanasan berlebih pada sambungan sepatu kabel LV panel. Penyeimbangan beban (load rebalancing) dapat menghemat jutaan rupiah susut energi per gardu.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

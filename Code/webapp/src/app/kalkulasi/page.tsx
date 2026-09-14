"use client";

import React, { useState, useMemo } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import {
  calculateNemaUnbalance,
  calculateTransformerAging,
  calculateTechnicalLosses,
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

  // Simulator Sliders State
  const [simVR, setSimVR] = useState<number>(228.0);
  const [simVS, setSimVS] = useState<number>(226.5);
  const [simVT, setSimVT] = useState<number>(229.5);
  const [simIR, setSimIR] = useState<number>(65.0);
  const [simIS, setSimIS] = useState<number>(45.0);
  const [simIT, setSimIT] = useState<number>(55.0);
  const [simMaxTemp, setSimMaxTemp] = useState<number>(48.0);
  const [simRoomTemp, setSimRoomTemp] = useState<number>(32.0);

  // Active inputs depending on mode
  const activeVR = simulatorMode ? simVR : currentData.vR || 228.0;
  const activeVS = simulatorMode ? simVS : currentData.vS || 227.0;
  const activeVT = simulatorMode ? simVT : currentData.vT || 229.0;
  const activeIR = simulatorMode ? simIR : currentData.iR || 55.0;
  const activeIS = simulatorMode ? simIS : currentData.iS || 48.0;
  const activeIT = simulatorMode ? simIT : currentData.iT || 62.0;
  const activeMaxTemp = simulatorMode
    ? simMaxTemp
    : Math.max(
        currentData.tempCableR || 42,
        currentData.tempCableS || 40,
        currentData.tempCableT || 45
      );
  const activeRoomTemp = simulatorMode ? simRoomTemp : currentData.tempRoom || 31.5;

  // Run Standard Engineering Calculations
  const unbalance = useMemo(
    () => calculateNemaUnbalance(activeVR, activeVS, activeVT, activeIR, activeIS, activeIT),
    [activeVR, activeVS, activeVT, activeIR, activeIS, activeIT]
  );

  const aging = useMemo(
    () => calculateTransformerAging(activeMaxTemp, activeRoomTemp),
    [activeMaxTemp, activeRoomTemp]
  );

  const losses = useMemo(
    () => calculateTechnicalLosses(activeIR, activeIS, activeIT),
    [activeIR, activeIS, activeIT]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Calculator className="w-4 h-4" />
            Modul Analitik Teknik Elektro
          </div>
          <h2 className="text-xl font-extrabold text-slate-100">
            Kalkulasi NEMA Unbalance & IEEE C57.91 Aging Trafo
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Analisis ketidakseimbangan tegangan/arus, degradasi termal isolasi trafo, dan susut rugi kawat netral untuk {selectedGardu.name}.
          </p>
        </div>

        {/* Simulator Toggle */}
        <div className="flex items-center gap-3 bg-slate-950/80 p-2 rounded-xl border border-slate-800 shrink-0">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            Simulator What-If
          </span>
          <button
            onClick={() => {
              if (!simulatorMode) {
                setSimVR(currentData.vR || 228);
                setSimVS(currentData.vS || 227);
                setSimVT(currentData.vT || 229);
                setSimIR(currentData.iR || 55);
                setSimIS(currentData.iS || 48);
                setSimIT(currentData.iT || 62);
              }
              setSimulatorMode(!simulatorMode);
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
              simulatorMode ? "bg-cyan-500" : "bg-slate-700"
            }`}
            title="Aktifkan mode simulasi slider"
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                simulatorMode ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Simulator Sliders Panel (Visible when simulatorMode is ON) */}
      {simulatorMode && (
        <div className="p-5 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4" />
              Kontrol Slider Beban & Suhu Simulasi (What-If Analysis)
            </div>
            <span className="text-[11px] text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              Ubah nilai slider untuk memprediksi unbalance & degradasi trafo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Arus Fasa Sliders */}
            <div className="space-y-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-200">Arus Fasa (Ampere)</span>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Fasa R:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simIR} A</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="160"
                  step="1"
                  value={simIR}
                  onChange={(e) => setSimIR(+e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Fasa S:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simIS} A</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="160"
                  step="1"
                  value={simIS}
                  onChange={(e) => setSimIS(+e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Fasa T:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simIT} A</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="160"
                  step="1"
                  value={simIT}
                  onChange={(e) => setSimIT(+e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            {/* Tegangan Fasa Sliders */}
            <div className="space-y-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-200">Tegangan Fasa (Volt)</span>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Tegangan R:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simVR} V</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="250"
                  step="0.5"
                  value={simVR}
                  onChange={(e) => setSimVR(+e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Tegangan S:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simVS} V</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="250"
                  step="0.5"
                  value={simVS}
                  onChange={(e) => setSimVS(+e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Tegangan T:</span>
                  <span className="font-mono text-cyan-400 font-bold">{simVT} V</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="250"
                  step="0.5"
                  value={simVT}
                  onChange={(e) => setSimVT(+e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            {/* Suhu Termal Sliders */}
            <div className="space-y-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-200">Temperatur (°C)</span>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Maks. Kabel/Busbar:</span>
                  <span className="font-mono text-amber-400 font-bold">{simMaxTemp} °C</span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="110"
                  step="0.5"
                  value={simMaxTemp}
                  onChange={(e) => setSimMaxTemp(+e.target.value)}
                  className="w-full accent-amber-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Suhu Ruangan Gardu:</span>
                  <span className="font-mono text-amber-400 font-bold">{simRoomTemp} °C</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="50"
                  step="0.5"
                  value={simRoomTemp}
                  onChange={(e) => setSimRoomTemp(+e.target.value)}
                  className="w-full accent-amber-400"
                />
              </div>
              <div className="pt-2 text-[10px] text-slate-400">
                *Simulasi langsung mengupdate rumus NEMA, IEEE, dan Losses di bawah.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3 Main Result Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: NEMA Unbalance */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                <span className="font-bold text-slate-200 text-sm">NEMA Unbalance Rate</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                NEMA MG-1
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="text-[11px] text-slate-400">Voltage Unbalance (VUR)</div>
                <div className="text-2xl font-black font-mono text-cyan-400 mt-1">
                  {unbalance.vur}%
                </div>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    unbalance.vStatus === "NORMAL"
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : unbalance.vStatus === "WARNING"
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                  }`}
                >
                  {unbalance.vStatus} (SPLN &lt; 2%)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="text-[11px] text-slate-400">Current Unbalance (CUR)</div>
                <div className="text-2xl font-black font-mono text-cyan-400 mt-1">
                  {unbalance.cur}%
                </div>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    unbalance.iStatus === "NORMAL"
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : unbalance.iStatus === "WARNING"
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                  }`}
                >
                  {unbalance.iStatus} (Batas 10%)
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Tegangan Rata-Rata (V_avg):</span>
                <span className="font-mono font-semibold">{unbalance.vAvg} V</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Deviasi Tegangan Maks:</span>
                <span className="font-mono font-semibold">{unbalance.maxVDev} V</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Arus Rata-Rata (I_avg):</span>
                <span className="font-mono font-semibold">{unbalance.iAvg} A</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Deviasi Arus Maks:</span>
                <span className="font-mono font-semibold">{unbalance.maxIDev} A</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-xl bg-slate-950 text-[11px] text-slate-400 border border-slate-800">
            Rumus: <code className="text-cyan-300 font-mono">CUR = (MaxDeviasi / I_avg) × 100%</code>
          </div>
        </div>

        {/* Card 2: IEEE C57.91 Transformer Aging */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-slate-200 text-sm">Degradasi Termal Trafo</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                IEEE C57.91
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="text-[11px] text-slate-400">Estimasi Hotspot (θ_H)</div>
                <div className="text-2xl font-black font-mono text-amber-400 mt-1">
                  {aging.hotSpotTemp}°C
                </div>
                <span className="inline-block mt-1 text-[10px] text-slate-400">
                  Ref 110°C (383K)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="text-[11px] text-slate-400">Faktor Penuaan (F_AA)</div>
                <div className="text-2xl font-black font-mono text-amber-400 mt-1">
                  {aging.agingFactor}x
                </div>
                <span
                  className={`inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    aging.status === "EXCELLENT" || aging.status === "NORMAL"
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                  }`}
                >
                  {aging.status}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Loss of Life / Hari:</span>
                <span className="font-mono font-semibold text-rose-400">
                  {aging.lossOfLifePercentPerDay}% / hari
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Proyeksi Sisa Umur Trafo:</span>
                <span className="font-mono font-semibold text-emerald-400">
                  ~{aging.estimatedRemainingYears} Tahun
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Baseline Desain PLN:</span>
                <span className="font-mono text-slate-400">180.000 Jam (~20.5 Tahun)</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-xl bg-slate-950 text-[11px] text-slate-400 border border-slate-800">
            Rumus: <code className="text-amber-300 font-mono">F_AA = exp((15000/383) - (15000/(θ_H+273)))</code>
          </div>
        </div>

        {/* Card 3: Technical Losses & Financial Loss */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-400" />
                <span className="font-bold text-slate-200 text-sm">Susut Netral & Finansial</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                SPLN D3.002
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="text-[11px] text-slate-400">Arus Kawat Netral (I_N)</div>
                <div className="text-2xl font-black font-mono text-rose-400 mt-1">
                  {losses.neutralCurrent} A
                </div>
                <span className="inline-block mt-1 text-[10px] text-slate-400">
                  Rugi Panas Kabel
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                <div className="text-[11px] text-slate-400">Daya Rugi Netral</div>
                <div className="text-2xl font-black font-mono text-rose-400 mt-1">
                  {losses.powerLossKW} kW
                </div>
                <span className="inline-block mt-1 text-[10px] text-slate-400">
                  R_N = 0.18 Ω
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Energi Hilang / Bulan:</span>
                <span className="font-mono font-semibold text-rose-400">
                  {losses.monthlyLossKWh} kWh/bulan
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Tarif TTL PLN (B-2/TR):</span>
                <span className="font-mono text-slate-400">Rp 1.444,70 / kWh</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 font-bold">Kerugian Finansial:</span>
                <span className="font-mono font-bold text-rose-400">
                  Rp {losses.monthlyCostIDR.toLocaleString("id-ID")}/bln
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-xl bg-slate-950 text-[11px] text-slate-400 border border-slate-800">
            Rumus: <code className="text-rose-300 font-mono">P_loss = I_N² × R_N (Susut Distribusi)</code>
          </div>
        </div>
      </div>

      {/* Engineering Knowledge Box */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          Pedoman Interpretasi Standar Operasional PLN
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 space-y-1">
            <span className="font-bold text-slate-300">1. NEMA MG-1 & ANSI C84.1</span>
            <p>
              Batas ketidakseimbangan tegangan (VUR) maksimal yang diizinkan PLN adalah 2.0%. Ketidakseimbangan arus (CUR) sebaiknya dijaga di bawah 10% agar arus kawat netral tidak melebihi 20% kapasitas nominal trafo.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 space-y-1">
            <span className="font-bold text-slate-300">2. IEEE C57.91-2011 Aging Factor</span>
            <p>
              Setiap kenaikan suhu titik panas (hot-spot) sebesar 6°C di atas 110°C akan menggandakan laju degradasi isolasi kertas trafo (F_AA meningkat 2x), memotong umur ekonomis trafo hingga separuhnya.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 space-y-1">
            <span className="font-bold text-slate-300">3. Mitigasi Susut Teknis Netral</span>
            <p>
              Arus kawat netral yang tinggi akibat fasa jomplang menyebabkan pemanasan berlebih pada sambungan sepatu kabel LV panel. Penyeimbangan beban (load rebalancing) dapat menghemat jutaan rupiah susut energi per gardu.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

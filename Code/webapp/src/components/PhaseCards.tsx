import React from "react";
import { Zap, Activity, LineChart as LineChartIcon, Flame, CheckCircle2 } from "lucide-react";

interface PhaseCardsProps {
  currentSnapshot: any;
}

export default function PhaseCards({ currentSnapshot }: PhaseCardsProps) {
  return (
    <>
      {/* TEGANGAN 3-FASA CARD */}
      <div className="glass-panel-pastel rounded-2xl p-5 shadow-lg transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">Tegangan (Fasa-Netral)</span>
          <span className="p-2 rounded-xl bg-pink-100 text-pink-600 border border-pink-200 shadow-sm">
            <Zap className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-rose-600 font-mono font-bold">V_R</span>
            <span className="text-xl font-black font-mono text-purple-950">{currentSnapshot.vR} <span className="text-xs font-normal text-purple-700">V</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-amber-600 font-mono font-bold">V_S</span>
            <span className="text-xl font-black font-mono text-purple-950">{currentSnapshot.vS} <span className="text-xs font-normal text-purple-700">V</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-cyan-600 font-mono font-bold">V_T</span>
            <span className="text-xl font-black font-mono text-purple-950">{currentSnapshot.vT} <span className="text-xs font-normal text-purple-700">V</span></span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-[11px] text-purple-800">
          <span>Standard 220V ±10%</span>
          <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">Nominal Normal</span>
        </div>
      </div>

      {/* ARUS 3-FASA CARD */}
      <div className="glass-panel-pastel rounded-2xl p-5 shadow-lg transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">Arus Listrik (3-Fasa)</span>
          <span className="p-2 rounded-xl bg-purple-100 text-purple-600 border border-purple-200 shadow-sm">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-rose-600 font-mono font-bold">I_R</span>
            <span className="text-xl font-black font-mono text-purple-950">{currentSnapshot.iR} <span className="text-xs font-normal text-purple-700">A</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-amber-600 font-mono font-bold">I_S</span>
            <span className="text-xl font-black font-mono text-purple-950">{currentSnapshot.iS} <span className="text-xs font-normal text-purple-700">A</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-cyan-600 font-mono font-bold">I_T</span>
            <span className="text-xl font-black font-mono text-purple-950">{currentSnapshot.iT} <span className="text-xs font-normal text-purple-700">A</span></span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-[11px] text-purple-800">
          <span>Arus Netral (I_N)</span>
          <span className="font-mono text-purple-800 font-bold bg-purple-100 px-2 py-0.5 rounded border border-purple-200">4.2 A</span>
        </div>
      </div>

      {/* DAYA AKTIF & POWER FACTOR */}
      <div className="glass-panel-pastel rounded-2xl p-5 shadow-lg transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">Total Daya & PF</span>
          <span className="p-2 rounded-xl bg-indigo-100 text-indigo-600 border border-indigo-200 shadow-sm">
            <LineChartIcon className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <span className="text-xs text-purple-700">Daya Aktif Total</span>
            <div className="text-2xl font-black font-mono text-pink-600 pastel-glow-text">
              {currentSnapshot.powerKW} <span className="text-xs font-semibold text-purple-800">kW</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-xs text-purple-700 block">PF</span>
              <span className="text-base font-extrabold font-mono text-purple-950">0.96</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-purple-700 block">Frekuensi</span>
              <span className="text-base font-extrabold font-mono text-purple-950">50.01 Hz</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-[11px] text-purple-800">
          <span>Energi Kumulatif</span>
          <span className="font-mono text-pink-700 font-bold bg-pink-100 px-2 py-0.5 rounded border border-pink-200">128.45 MWh</span>
        </div>
      </div>

      {/* UNBALANCE & ML ANOMALY SCORE */}
      <div className="glass-panel-pastel rounded-2xl p-5 shadow-lg transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">Unbalance & Anomali</span>
          <span className="p-2 rounded-xl bg-emerald-100 text-emerald-600 border border-emerald-200 shadow-sm">
            <Flame className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-purple-700">Unbalance</span>
              <span className="text-xs font-bold font-mono text-emerald-700">{currentSnapshot.unbalancePct}%</span>
            </div>
            <div className="w-full bg-purple-100 rounded-full h-2 overflow-hidden border border-purple-200">
              <div
                className="bg-gradient-to-r from-emerald-400 to-teal-400 h-full rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${Math.min(currentSnapshot.unbalancePct * 5, 100)}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-purple-700">Anomaly Score</span>
              <span className="text-xs font-bold font-mono text-pink-600">{currentSnapshot.anomalyScore}</span>
            </div>
            <div className="w-full bg-purple-100 rounded-full h-2 overflow-hidden border border-purple-200">
              <div
                className="bg-gradient-to-r from-pink-400 to-purple-500 h-full rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${currentSnapshot.anomalyScore * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-[11px] text-purple-800">
          <span>Status ML</span>
          <span className="text-emerald-700 font-bold bg-emerald-100 px-2.5 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> Normal
          </span>
        </div>
      </div>
    </>
  );
}

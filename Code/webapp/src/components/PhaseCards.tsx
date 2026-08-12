import React from "react";
import { Zap, Activity, LineChart as LineChartIcon, Flame, CheckCircle2 } from "lucide-react";

interface PhaseCardsProps {
  currentSnapshot: any;
}

export default function PhaseCards({ currentSnapshot }: PhaseCardsProps) {
  return (
    <>
      {/* TEGANGAN 3-FASA CARD */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tegangan (Fasa-Netral)</span>
          <span className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Zap className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-rose-400 font-mono font-bold">V_R</span>
            <span className="text-lg font-bold font-mono text-slate-100">{currentSnapshot.vR} <span className="text-xs font-normal text-slate-400">V</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-amber-400 font-mono font-bold">V_S</span>
            <span className="text-lg font-bold font-mono text-slate-100">{currentSnapshot.vS} <span className="text-xs font-normal text-slate-400">V</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-cyan-400 font-mono font-bold">V_T</span>
            <span className="text-lg font-bold font-mono text-slate-100">{currentSnapshot.vT} <span className="text-xs font-normal text-slate-400">V</span></span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Standard 220V ±10%</span>
          <span className="text-emerald-400 font-medium">Nominal Normal</span>
        </div>
      </div>

      {/* ARUS 3-FASA CARD */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Arus Listrik (3-Fasa)</span>
          <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-rose-400 font-mono font-bold">I_R</span>
            <span className="text-lg font-bold font-mono text-slate-100">{currentSnapshot.iR} <span className="text-xs font-normal text-slate-400">A</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-amber-400 font-mono font-bold">I_S</span>
            <span className="text-lg font-bold font-mono text-slate-100">{currentSnapshot.iS} <span className="text-xs font-normal text-slate-400">A</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-cyan-400 font-mono font-bold">I_T</span>
            <span className="text-lg font-bold font-mono text-slate-100">{currentSnapshot.iT} <span className="text-xs font-normal text-slate-400">A</span></span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Arus Netral (I_N)</span>
          <span className="font-mono text-slate-200 font-bold">4.2 A</span>
        </div>
      </div>

      {/* DAYA AKTIF & POWER FACTOR */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Daya & PF</span>
          <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <LineChartIcon className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <span className="text-xs text-slate-400">Daya Aktif Total</span>
            <div className="text-xl font-black font-mono text-cyan-400">
              {currentSnapshot.powerKW} <span className="text-xs font-semibold text-slate-300">kW</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-xs text-slate-400 block">PF</span>
              <span className="text-base font-bold font-mono text-slate-100">0.96</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 block">Frekuensi</span>
              <span className="text-base font-bold font-mono text-slate-100">50.01 Hz</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Energi Kumulatif</span>
          <span className="font-mono text-cyan-300 font-semibold">128.45 MWh</span>
        </div>
      </div>

      {/* UNBALANCE & ML ANOMALY SCORE */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Unbalance & Anomali</span>
          <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Flame className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Unbalance</span>
              <span className="text-xs font-bold font-mono text-emerald-400">{currentSnapshot.unbalancePct}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(currentSnapshot.unbalancePct * 5, 100)}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Anomal Score</span>
              <span className="text-xs font-bold font-mono text-cyan-400">{currentSnapshot.anomalyScore}</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${currentSnapshot.anomalyScore * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Status ML</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> Normal
          </span>
        </div>
      </div>
    </>
  );
}

import React from "react";
import { Zap, Activity, LineChart as LineChartIcon, Flame, CheckCircle2 } from "lucide-react";

interface PhaseCardsProps {
  currentSnapshot: any;
}

export default function PhaseCards({ currentSnapshot }: PhaseCardsProps) {
  return (
    <>
      {/* TEGANGAN 3-FASA CARD */}
      <div className="glass-panel-pink rounded-2xl p-5 shadow-2xl transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-pink-300 uppercase tracking-wider">Tegangan (Fasa-Netral)</span>
          <span className="p-2 rounded-xl bg-pink-500/20 text-pink-300 border border-pink-400/40 shadow-md shadow-pink-500/20">
            <Zap className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-rose-400 font-mono font-bold">V_R</span>
            <span className="text-xl font-black font-mono text-pink-100">{currentSnapshot.vR} <span className="text-xs font-normal text-pink-300/70">V</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-amber-300 font-mono font-bold">V_S</span>
            <span className="text-xl font-black font-mono text-pink-100">{currentSnapshot.vS} <span className="text-xs font-normal text-pink-300/70">V</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-cyan-300 font-mono font-bold">V_T</span>
            <span className="text-xl font-black font-mono text-pink-100">{currentSnapshot.vT} <span className="text-xs font-normal text-pink-300/70">V</span></span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-pink-500/20 flex items-center justify-between text-[11px] text-pink-200/80">
          <span>Standard 220V ±10%</span>
          <span className="text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-400/40">Nominal Normal</span>
        </div>
      </div>

      {/* ARUS 3-FASA CARD */}
      <div className="glass-panel-pink rounded-2xl p-5 shadow-2xl transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-pink-300 uppercase tracking-wider">Arus Listrik (3-Fasa)</span>
          <span className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-400/40 shadow-md shadow-purple-500/20">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-rose-400 font-mono font-bold">I_R</span>
            <span className="text-xl font-black font-mono text-pink-100">{currentSnapshot.iR} <span className="text-xs font-normal text-pink-300/70">A</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-amber-300 font-mono font-bold">I_S</span>
            <span className="text-xl font-black font-mono text-pink-100">{currentSnapshot.iS} <span className="text-xs font-normal text-pink-300/70">A</span></span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-cyan-300 font-mono font-bold">I_T</span>
            <span className="text-xl font-black font-mono text-pink-100">{currentSnapshot.iT} <span className="text-xs font-normal text-pink-300/70">A</span></span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-pink-500/20 flex items-center justify-between text-[11px] text-pink-200/80">
          <span>Arus Netral (I_N)</span>
          <span className="font-mono text-fuchsia-300 font-bold bg-fuchsia-500/20 px-2 py-0.5 rounded border border-fuchsia-400/40">4.2 A</span>
        </div>
      </div>

      {/* DAYA AKTIF & POWER FACTOR */}
      <div className="glass-panel-pink rounded-2xl p-5 shadow-2xl transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-pink-300 uppercase tracking-wider">Total Daya & PF</span>
          <span className="p-2 rounded-xl bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40 shadow-md shadow-fuchsia-500/20">
            <LineChartIcon className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <span className="text-xs text-pink-200/80">Daya Aktif Total</span>
            <div className="text-2xl font-black font-mono text-pink-300 pink-glow-text">
              {currentSnapshot.powerKW} <span className="text-xs font-semibold text-pink-200">kW</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-xs text-pink-200/80 block">PF</span>
              <span className="text-base font-extrabold font-mono text-pink-100">0.96</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-pink-200/80 block">Frekuensi</span>
              <span className="text-base font-extrabold font-mono text-pink-100">50.01 Hz</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-pink-500/20 flex items-center justify-between text-[11px] text-pink-200/80">
          <span>Energi Kumulatif</span>
          <span className="font-mono text-pink-300 font-bold bg-pink-500/20 px-2 py-0.5 rounded border border-pink-400/40">128.45 MWh</span>
        </div>
      </div>

      {/* UNBALANCE & ML ANOMALY SCORE */}
      <div className="glass-panel-pink rounded-2xl p-5 shadow-2xl transition-all duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-xs font-bold text-pink-300 uppercase tracking-wider">Unbalance & Anomali</span>
          <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 shadow-md shadow-emerald-500/20">
            <Flame className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-pink-200/80">Unbalance</span>
              <span className="text-xs font-bold font-mono text-emerald-300">{currentSnapshot.unbalancePct}%</span>
            </div>
            <div className="w-full bg-purple-950/80 rounded-full h-2 overflow-hidden border border-pink-500/20">
              <div
                className="bg-gradient-to-r from-emerald-400 to-teal-300 h-full rounded-full transition-all duration-500 shadow-sm shadow-emerald-400/50"
                style={{ width: `${Math.min(currentSnapshot.unbalancePct * 5, 100)}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-pink-200/80">Anomaly Score</span>
              <span className="text-xs font-bold font-mono text-pink-300">{currentSnapshot.anomalyScore}</span>
            </div>
            <div className="w-full bg-purple-950/80 rounded-full h-2 overflow-hidden border border-pink-500/20">
              <div
                className="bg-gradient-to-r from-pink-400 to-fuchsia-400 h-full rounded-full transition-all duration-500 shadow-sm shadow-pink-400/50"
                style={{ width: `${currentSnapshot.anomalyScore * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-pink-500/20 flex items-center justify-between text-[11px] text-pink-200/80">
          <span>Status ML</span>
          <span className="text-emerald-300 font-bold bg-emerald-500/20 px-2.5 py-0.5 rounded-md border border-emerald-400/40 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> Normal
          </span>
        </div>
      </div>
    </>
  );
}

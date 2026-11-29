import React from "react";
import { Zap, Activity, LineChart as LineChartIcon, Flame, CheckCircle2 } from "lucide-react";
import { calculateNeutralVector } from "@/lib/electricalFormulas";

interface PhaseCardsProps {
  currentSnapshot: any;
}

export default function PhaseCards({ currentSnapshot }: PhaseCardsProps) {
  const iR = Number(currentSnapshot?.iR) || 54.2;
  const iS = Number(currentSnapshot?.iS) || 48.6;
  const iT = Number(currentSnapshot?.iT) || 62.1;
  const neutral = calculateNeutralVector(iR, iS, iT, 150);
  return (
    <>
      {/* TEGANGAN 3-FASA CARD */}
      <div className="glass-panel-pln rounded-2xl p-4 sm:p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] sm:text-xs font-bold text-sky-900 uppercase tracking-wider">Tegangan (F-N)</span>
            <span className="p-1.5 sm:p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200 shadow-sm">
              <Zap className="h-4 w-4 text-red-600 fill-red-600" />
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-red-600 font-mono font-bold">V_R</span>
              <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                {currentSnapshot.vR} <span className="text-xs font-normal text-slate-500">V</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-amber-600 font-mono font-bold">V_S</span>
              <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                {currentSnapshot.vS} <span className="text-xs font-normal text-slate-500">V</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-sky-600 font-mono font-bold">V_T</span>
              <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                {currentSnapshot.vT} <span className="text-xs font-normal text-slate-500">V</span>
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-700">
          <span>SPLN 220V ±10%</span>
          <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
            Normal
          </span>
        </div>
      </div>

      {/* ARUS 3-FASA CARD */}
      <div className="glass-panel-pln rounded-2xl p-4 sm:p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] sm:text-xs font-bold text-sky-900 uppercase tracking-wider">Arus Beban (3-Fasa)</span>
            <span className="p-1.5 sm:p-2 rounded-xl bg-yellow-100 text-amber-700 border border-yellow-300 shadow-sm">
              <Activity className="h-4 w-4 text-amber-600" />
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-red-600 font-mono font-bold">I_R</span>
              <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                {currentSnapshot.iR} <span className="text-xs font-normal text-slate-500">A</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-amber-600 font-mono font-bold">I_S</span>
              <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                {currentSnapshot.iS} <span className="text-xs font-normal text-slate-500">A</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-sky-600 font-mono font-bold">I_T</span>
              <span className="text-lg sm:text-xl font-black font-mono text-slate-900">
                {currentSnapshot.iT} <span className="text-xs font-normal text-slate-500">A</span>
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-700">
          <span>Arus Netral (I_N Vektoral)</span>
          <span className="font-mono text-sky-800 font-bold bg-sky-100 px-2 py-0.5 rounded border border-sky-200 text-[10px]">
            {neutral.neutralCurrent} A
          </span>
        </div>
      </div>

      {/* DAYA AKTIF & POWER FACTOR */}
      <div className="glass-panel-pln rounded-2xl p-4 sm:p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] sm:text-xs font-bold text-sky-900 uppercase tracking-wider">Total Daya & PF</span>
            <span className="p-1.5 sm:p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200 shadow-sm">
              <LineChartIcon className="h-4 w-4" />
            </span>
          </div>
          <div className="space-y-2.5">
            <div>
              <span className="text-[11px] text-slate-500">Daya Aktif Total</span>
              <div className="text-xl sm:text-2xl font-black font-mono text-sky-700 pln-glow-text">
                {currentSnapshot.powerKW} <span className="text-xs font-semibold text-slate-600">kW</span>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-[10px] text-slate-500 block">Power Factor</span>
                <span className="text-sm sm:text-base font-extrabold font-mono text-slate-900">0.96</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">Frekuensi</span>
                <span className="text-sm sm:text-base font-extrabold font-mono text-slate-900">50.01 Hz</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-700">
          <span>Kumulatif</span>
          <span className="font-mono text-sky-800 font-bold bg-sky-100 px-2 py-0.5 rounded border border-sky-200 text-[10px]">
            128.4 MWh
          </span>
        </div>
      </div>

      {/* UNBALANCE & ANOMALY SCORE */}
      <div className="glass-panel-pln rounded-2xl p-4 sm:p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] sm:text-xs font-bold text-sky-900 uppercase tracking-wider">Unbalance & Anomali</span>
            <span className="p-1.5 sm:p-2 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm">
              <Flame className="h-4 w-4 text-red-600" />
            </span>
          </div>
          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-slate-500">Unbalance</span>
                <span className="text-xs font-bold font-mono text-emerald-700">{currentSnapshot.unbalancePct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 sm:h-2 overflow-hidden border border-slate-200">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${Math.min(currentSnapshot.unbalancePct * 5, 100)}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-slate-500">Indeks Anomali</span>
                <span className="text-xs font-bold font-mono text-sky-700">{currentSnapshot.anomalyScore}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 sm:h-2 overflow-hidden border border-slate-200">
                <div
                  className="bg-gradient-to-r from-sky-500 to-blue-600 h-full rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${currentSnapshot.anomalyScore * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-sky-100 flex items-center justify-between text-[11px] text-slate-700">
          <span>Status Algoritma</span>
          <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1 text-[10px]">
            <CheckCircle2 className="h-3 w-3" /> Normal
          </span>
        </div>
      </div>
    </>
  );
}

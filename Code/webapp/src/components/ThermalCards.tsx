import React from "react";
import { Thermometer, CheckCircle2, AlertTriangle } from "lucide-react";

interface ThermalCardsProps {
  currentSnapshot: any;
}

export default function ThermalCards({ currentSnapshot }: ThermalCardsProps) {
  // Logic deteksi overheat sederhana untuk UI (merah jika > 60)
  const isOverheatR = currentSnapshot.tempCableR > 60;
  const isOverheatS = currentSnapshot.tempCableS > 60;
  const isOverheatT = currentSnapshot.tempCableT > 60;
  
  const hasWarning = isOverheatR || isOverheatS || isOverheatT;

  return (
    <div className={`bg-slate-900/60 border ${hasWarning ? 'border-rose-500/50 shadow-rose-500/10' : 'border-slate-800'} rounded-2xl p-5 shadow-xl hover:border-slate-700 transition-all`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Suhu Kabel (IR Sensor)</span>
        <span className={`p-2 rounded-xl ${hasWarning ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'} border`}>
          <Thermometer className={`h-4 w-4 ${hasWarning ? 'animate-pulse' : ''}`} />
        </span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-baseline justify-between">
          <span className="text-slate-400">Kabel Fasa R</span>
          <span className={`font-mono font-bold ${isOverheatR ? 'text-rose-500' : 'text-rose-400'}`}>{currentSnapshot.tempCableR} °C</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-slate-400">Kabel Fasa S</span>
          <span className={`font-mono font-bold ${isOverheatS ? 'text-rose-500' : 'text-amber-400'}`}>{currentSnapshot.tempCableS} °C</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-slate-400">Kabel Fasa T</span>
          <span className={`font-mono font-bold ${isOverheatT ? 'text-rose-500' : 'text-cyan-400'}`}>{currentSnapshot.tempCableT} °C</span>
        </div>
        <div className="flex items-baseline justify-between pt-1 border-t border-slate-800">
          <span className="text-slate-400">Ruang Panel</span>
          <span className="font-mono font-bold text-emerald-400">{currentSnapshot.tempRoom} °C</span>
        </div>
      </div>
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
        <span className="text-slate-400">Status Termal</span>
        {hasWarning ? (
           <span className="text-rose-500 font-semibold flex items-center gap-1">
             <AlertTriangle className="h-3 w-3 animate-pulse" /> OVERHEAT DETECTED
           </span>
        ) : (
           <span className="text-emerald-400 font-semibold flex items-center gap-1">
             <CheckCircle2 className="h-3 w-3" /> Normal (&lt;60°C)
           </span>
        )}
      </div>
    </div>
  );
}

import React from "react";
import { Thermometer, CheckCircle2, AlertTriangle } from "lucide-react";

interface ThermalCardsProps {
  currentSnapshot: any;
}

export default function ThermalCards({ currentSnapshot }: ThermalCardsProps) {
  const isOverheatR = currentSnapshot.tempCableR > 60;
  const isOverheatS = currentSnapshot.tempCableS > 60;
  const isOverheatT = currentSnapshot.tempCableT > 60;
  
  const hasWarning = isOverheatR || isOverheatS || isOverheatT;

  return (
    <div className={`glass-panel rounded-2xl p-5 shadow-2xl transition-all duration-300 hover:scale-[1.01] ${hasWarning ? 'border-rose-500/50 shadow-rose-500/20' : ''}`}>
      <div className="flex items-center justify-between mb-3.5">
        <span className="text-xs font-bold text-sky-300 uppercase tracking-wider">Suhu Kabel (IR Sensor)</span>
        <span className={`p-2 rounded-xl ${hasWarning ? 'bg-rose-500/15 text-rose-300 border-rose-400/30' : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'} border shadow-md`}>
          <Thermometer className={`h-4 w-4 ${hasWarning ? 'animate-pulse' : ''}`} />
        </span>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex items-baseline justify-between">
          <span className="text-sky-300/80">Kabel Fasa R</span>
          <span className={`font-mono font-bold text-sm ${isOverheatR ? 'text-rose-400' : 'text-rose-300'}`}>{currentSnapshot.tempCableR} °C</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-sky-300/80">Kabel Fasa S</span>
          <span className={`font-mono font-bold text-sm ${isOverheatS ? 'text-rose-400' : 'text-amber-300'}`}>{currentSnapshot.tempCableS} °C</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-sky-300/80">Kabel Fasa T</span>
          <span className={`font-mono font-bold text-sm ${isOverheatT ? 'text-rose-400' : 'text-cyan-300'}`}>{currentSnapshot.tempCableT} °C</span>
        </div>
        <div className="flex items-baseline justify-between pt-1.5 border-t border-sky-500/20">
          <span className="text-sky-300/80">Ruang Panel</span>
          <span className="font-mono font-bold text-sm text-emerald-300">{currentSnapshot.tempRoom} °C</span>
        </div>
      </div>
      <div className="mt-3.5 pt-2.5 border-t border-sky-500/20 flex items-center justify-between text-[11px]">
        <span className="text-sky-300/80">Status Termal</span>
        {hasWarning ? (
           <span className="text-rose-400 font-bold bg-rose-500/15 px-2.5 py-0.5 rounded-md border border-rose-400/30 flex items-center gap-1">
             <AlertTriangle className="h-3 w-3 animate-pulse" /> OVERHEAT DETECTED
           </span>
        ) : (
           <span className="text-emerald-300 font-bold bg-emerald-500/15 px-2.5 py-0.5 rounded-md border border-emerald-400/30 flex items-center gap-1">
             <CheckCircle2 className="h-3 w-3" /> Normal (&lt;60°C)
           </span>
        )}
      </div>
    </div>
  );
}

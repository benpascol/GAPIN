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
    <div className={`glass-panel-pastel rounded-2xl p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] ${hasWarning ? 'border-rose-400/80 shadow-rose-200/50' : ''}`}>
      <div className="flex items-center justify-between mb-3.5">
        <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">Suhu Kabel (IR Sensor)</span>
        <span className={`p-2 rounded-xl ${hasWarning ? 'bg-rose-100 text-rose-600 border-rose-200' : 'bg-pink-100 text-pink-600 border-pink-200'} border shadow-sm`}>
          <Thermometer className={`h-4 w-4 ${hasWarning ? 'animate-pulse' : ''}`} />
        </span>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex items-baseline justify-between">
          <span className="text-purple-800">Kabel Fasa R</span>
          <span className={`font-mono font-bold text-sm ${isOverheatR ? 'text-rose-600' : 'text-rose-500'}`}>{currentSnapshot.tempCableR} °C</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-purple-800">Kabel Fasa S</span>
          <span className={`font-mono font-bold text-sm ${isOverheatS ? 'text-rose-600' : 'text-amber-600'}`}>{currentSnapshot.tempCableS} °C</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-purple-800">Kabel Fasa T</span>
          <span className={`font-mono font-bold text-sm ${isOverheatT ? 'text-rose-600' : 'text-cyan-600'}`}>{currentSnapshot.tempCableT} °C</span>
        </div>
        <div className="flex items-baseline justify-between pt-1.5 border-t border-purple-100">
          <span className="text-purple-800">Ruang Panel</span>
          <span className="font-mono font-bold text-sm text-emerald-600">{currentSnapshot.tempRoom} °C</span>
        </div>
      </div>
      <div className="mt-3.5 pt-2.5 border-t border-purple-100 flex items-center justify-between text-[11px]">
        <span className="text-purple-800">Status Termal</span>
        {hasWarning ? (
           <span className="text-rose-700 font-bold bg-rose-100 px-2.5 py-0.5 rounded-md border border-rose-200 flex items-center gap-1">
             <AlertTriangle className="h-3 w-3 animate-pulse text-rose-600" /> OVERHEAT DETECTED
           </span>
        ) : (
           <span className="text-emerald-700 font-bold bg-emerald-100 px-2.5 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
             <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Normal (&lt;60°C)
           </span>
        )}
      </div>
    </div>
  );
}

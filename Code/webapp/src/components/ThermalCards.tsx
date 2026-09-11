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
    <div className={`glass-panel-pln rounded-2xl p-4 sm:p-5 shadow-lg transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between ${hasWarning ? 'border-red-400 shadow-red-200/50' : ''}`}>
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] sm:text-xs font-bold text-sky-900 uppercase tracking-wider">Suhu Kabel (IR Sensor)</span>
          <span className={`p-1.5 sm:p-2 rounded-xl ${hasWarning ? 'bg-red-100 text-red-600 border-red-200' : 'bg-sky-100 text-sky-700 border-sky-200'} border shadow-sm`}>
            <Thermometer className={`h-4 w-4 ${hasWarning ? 'animate-pulse text-red-600' : ''}`} />
          </span>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex items-baseline justify-between">
            <span className="text-slate-600 font-medium">Kabel Fasa R</span>
            <span className="font-mono font-bold text-sm text-red-600">{currentSnapshot.tempCableR} °C</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-slate-600 font-medium">Kabel Fasa S</span>
            <span className="font-mono font-bold text-sm text-amber-600">{currentSnapshot.tempCableS} °C</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-slate-600 font-medium">Kabel Fasa T</span>
            <span className="font-mono font-bold text-sm text-sky-600">{currentSnapshot.tempCableT} °C</span>
          </div>
          <div className="flex items-baseline justify-between pt-1.5 border-t border-sky-100">
            <span className="text-slate-600 font-medium">Ruang Panel</span>
            <span className="font-mono font-bold text-sm text-emerald-600">{currentSnapshot.tempRoom} °C</span>
          </div>
        </div>
      </div>
      <div className="mt-3.5 pt-2.5 border-t border-sky-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-700 font-medium">Status Termal</span>
        {hasWarning ? (
           <span className="text-red-700 font-bold bg-red-100 px-2 py-0.5 rounded-md border border-red-200 flex items-center gap-1 text-[10px]">
             <AlertTriangle className="h-3 w-3 animate-pulse text-red-600" /> OVERHEAT
           </span>
        ) : (
           <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1 text-[10px]">
             <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Normal (&lt;60°C)
           </span>
        )}
      </div>
    </div>
  );
}

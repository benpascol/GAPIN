import React from "react";
import { BrainCircuit, LineChart as LineChartIcon, Eye } from "lucide-react";

interface MLTabProps {
  selectedGardu: any;
}

export default function MLTab({ selectedGardu }: MLTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* ISOLATION FOREST CARD */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-100">Isolation Forest (Deteksi Susut/Pencurian)</h4>
            <span className="text-[11px] text-slate-400">Supervised Maintenance Model</span>
          </div>
        </div>
        <div className="text-lg font-bold text-slate-100 mb-2">Indikasi Susut: <span className="text-emerald-400 font-mono">0.0%</span></div>
        <p className="text-xs text-slate-400 mb-4">Klasifikasi Jenis Gangguan: Memeriksa risiko susut non-teknis, pencurian, atau koneksi terminal kabel kendor.</p>
        <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium inline-flex items-center gap-1.5">
          Status: Terminal Trafo Aman
        </div>
      </div>

      {/* PROPHET FORECAST CARD */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <LineChartIcon className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-100">Prophet Load Predictor</h4>
            <span className="text-[11px] text-slate-400">Time-Series Load Forecasting</span>
          </div>
        </div>
        <div className="text-lg font-bold text-slate-100 mb-2">Prediksi Peak: <span className="text-indigo-400 font-mono">33.1 kW</span></div>
        <p className="text-xs text-slate-400 mb-4">Model memprediksi estimasi puncak beban gardu malam ini pukul 17:30 WIB tanpa melampaui kapasitas CT ({selectedGardu.ctRatio}).</p>
        <div className="px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold inline-flex items-center gap-1.5">
          Kapasitas CT Aman (66.2%)
        </div>
      </div>
    </div>
  );
}

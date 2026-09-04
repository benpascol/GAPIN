import React from "react";
import { BrainCircuit, LineChart as LineChartIcon } from "lucide-react";

interface MLTabProps {
  selectedGardu: any;
}

export default function MLTab({ selectedGardu }: MLTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* ISOLATION FOREST CARD */}
      <div className="glass-panel-pln rounded-2xl p-6 shadow-lg">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-sky-100 border border-sky-300 text-sky-700 shadow-sm">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-sky-950">Isolation Forest (Deteksi Susut/Pencurian)</h4>
            <span className="text-[11px] text-slate-600 font-medium">Supervised Maintenance Model</span>
          </div>
        </div>
        <div className="text-xl font-bold text-sky-950 mb-2">Indikasi Susut: <span className="text-emerald-700 font-mono">0.0%</span></div>
        <p className="text-xs text-slate-600 mb-4 font-medium">Klasifikasi Jenis Gangguan: Memeriksa risiko susut non-teknis, pencurian, atau koneksi terminal kabel kendor.</p>
        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
          Status: Terminal Trafo Aman
        </div>
      </div>

      {/* PROPHET FORECAST CARD */}
      <div className="glass-panel-pln rounded-2xl p-6 shadow-lg">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-yellow-100 border border-yellow-300 text-amber-700 shadow-sm">
            <LineChartIcon className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-sky-950">Prophet Load Predictor</h4>
            <span className="text-[11px] text-slate-600 font-medium">Time-Series Load Forecasting</span>
          </div>
        </div>
        <div className="text-xl font-bold text-sky-950 mb-2">Prediksi Peak: <span className="text-sky-700 font-mono">33.1 kW</span></div>
        <p className="text-xs text-slate-600 mb-4 font-medium">Model memprediksi estimasi puncak beban gardu malam ini pukul 17:30 WIB tanpa melampaui kapasitas CT ({selectedGardu.ctRatio}).</p>
        <div className="px-3.5 py-1.5 rounded-xl bg-sky-100 border border-sky-300 text-sky-900 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
          Kapasitas CT Aman (66.2%)
        </div>
      </div>
    </div>
  );
}

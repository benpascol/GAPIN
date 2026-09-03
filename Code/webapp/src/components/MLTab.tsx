import React from "react";
import { BrainCircuit, LineChart as LineChartIcon } from "lucide-react";

interface MLTabProps {
  selectedGardu: any;
}

export default function MLTab({ selectedGardu }: MLTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* ISOLATION FOREST CARD */}
      <div className="glass-panel rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 shadow-md">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-sky-100">Isolation Forest (Deteksi Susut/Pencurian)</h4>
            <span className="text-[11px] text-sky-300/70">Supervised Maintenance Model</span>
          </div>
        </div>
        <div className="text-xl font-bold text-sky-100 mb-2">Indikasi Susut: <span className="text-emerald-300 font-mono">0.0%</span></div>
        <p className="text-xs text-sky-300/80 mb-4">Klasifikasi Jenis Gangguan: Memeriksa risiko susut non-teknis, pencurian, atau koneksi terminal kabel kendor.</p>
        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5">
          Status: Terminal Trafo Aman
        </div>
      </div>

      {/* PROPHET FORECAST CARD */}
      <div className="glass-panel rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 shadow-md">
            <LineChartIcon className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-sky-100">Prophet Load Predictor</h4>
            <span className="text-[11px] text-sky-300/70">Time-Series Load Forecasting</span>
          </div>
        </div>
        <div className="text-xl font-bold text-sky-100 mb-2">Prediksi Peak: <span className="text-cyan-300 font-mono">33.1 kW</span></div>
        <p className="text-xs text-sky-300/80 mb-4">Model memprediksi estimasi puncak beban gardu malam ini pukul 17:30 WIB tanpa melampaui kapasitas CT ({selectedGardu.ctRatio}).</p>
        <div className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5">
          Kapasitas CT Aman (66.2%)
        </div>
      </div>
    </div>
  );
}

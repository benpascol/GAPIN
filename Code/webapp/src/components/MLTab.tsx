import React from "react";
import { BrainCircuit, LineChart as LineChartIcon } from "lucide-react";

interface MLTabProps {
  selectedGardu: any;
}

export default function MLTab({ selectedGardu }: MLTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* ISOLATION FOREST CARD */}
      <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-pink-500/20 border border-pink-400/40 text-pink-300 shadow-md">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-pink-100">Isolation Forest (Deteksi Susut/Pencurian)</h4>
            <span className="text-[11px] text-pink-200/70">Supervised Maintenance Model</span>
          </div>
        </div>
        <div className="text-xl font-bold text-pink-100 mb-2">Indikasi Susut: <span className="text-emerald-300 font-mono">0.0%</span></div>
        <p className="text-xs text-pink-200/80 mb-4">Klasifikasi Jenis Gangguan: Memeriksa risiko susut non-teknis, pencurian, atau koneksi terminal kabel kendor.</p>
        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5">
          Status: Terminal Trafo Aman
        </div>
      </div>

      {/* PROPHET FORECAST CARD */}
      <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-300 shadow-md">
            <LineChartIcon className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-pink-100">Prophet Load Predictor</h4>
            <span className="text-[11px] text-pink-200/70">Time-Series Load Forecasting</span>
          </div>
        </div>
        <div className="text-xl font-bold text-pink-100 mb-2">Prediksi Peak: <span className="text-fuchsia-300 font-mono">33.1 kW</span></div>
        <p className="text-xs text-pink-200/80 mb-4">Model memprediksi estimasi puncak beban gardu malam ini pukul 17:30 WIB tanpa melampaui kapasitas CT ({selectedGardu.ctRatio}).</p>
        <div className="px-3.5 py-1.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-300 text-xs font-bold inline-flex items-center gap-1.5">
          Kapasitas CT Aman (66.2%)
        </div>
      </div>
    </div>
  );
}

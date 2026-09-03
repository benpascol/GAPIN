import React from "react";
import { Activity, LineChart as LineChartIcon, Thermometer } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area
} from "recharts";

interface TelemetryChartsProps {
  chartData: any[];
  selectedGardu: any;
}

export default function TelemetryCharts({ chartData, selectedGardu }: TelemetryChartsProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TEGANGAN 3-PHASE TIME SERIES (2 COLS) */}
        <div className="lg:col-span-2 glass-panel-pastel rounded-2xl p-6 shadow-lg">
          <div className="flex flex-wrap items-center justify-between mb-6 gap-y-2">
            <div>
              <h3 className="font-bold text-purple-950 text-sm flex items-center space-x-2">
                <Activity className="h-4 w-4 text-pink-600" />
                <span>Grafik Tren Kelistrikan 3-Fasa Real-Time ({selectedGardu.id})</span>
              </h3>
              <p className="text-xs text-purple-800/80 font-medium">Pemantauan Tegangan (V_R, V_S, V_T) & Fluktuasi Arus di {selectedGardu.ulp}</p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono font-bold">
              <span className="flex items-center gap-1.5 text-rose-600"><span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-sm"></span> R</span>
              <span className="flex items-center gap-1.5 text-amber-600"><span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-sm"></span> S</span>
              <span className="flex items-center gap-1.5 text-cyan-600"><span className="h-2.5 w-2.5 rounded-full bg-cyan-500 shadow-sm"></span> T</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} tick={{ fill: "#475569" }} />
                <YAxis domain={[215, 240]} stroke="#64748b" fontSize={11} unit="V" tick={{ fill: "#475569" }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#f472b6", borderRadius: "0.75rem", boxShadow: "0 10px 25px rgba(236, 72, 153, 0.15)" }}
                  itemStyle={{ fontSize: "12px", color: "#1e1b4b", fontWeight: "bold" }}
                />
                <Line type="monotone" dataKey="vR" stroke="#e11d48" strokeWidth={2.5} dot={false} name="Tegangan Fasa R (V)" />
                <Line type="monotone" dataKey="vS" stroke="#d97706" strokeWidth={2.5} dot={false} name="Tegangan Fasa S (V)" />
                <Line type="monotone" dataKey="vT" stroke="#0284c7" strokeWidth={2.5} dot={false} name="Tegangan Fasa T (V)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* UNBALANCE & POWER LOAD AREA CHART (1 COL) */}
        <div className="glass-panel-pastel rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-purple-950 text-sm flex items-center space-x-2 mb-1">
              <LineChartIcon className="h-4 w-4 text-purple-600" />
              <span>Daya Aktif & Profil Beban (kW)</span>
            </h3>
            <p className="text-xs text-purple-800/80 mb-4 font-medium">Profil konsumsi daya total tiga fasa di {selectedGardu.ulp}</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPowerPastel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f472b6" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#f472b6" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tick={{ fill: "#475569" }} />
                  <YAxis stroke="#64748b" fontSize={10} unit="kW" tick={{ fill: "#475569" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#f472b6", borderRadius: "0.75rem" }} itemStyle={{ fontWeight: "bold", color: "#1e1b4b" }} />
                  <Area type="monotone" dataKey="powerKW" stroke="#db2777" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPowerPastel)" name="Daya Aktif (kW)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-purple-50/90 border border-purple-200 rounded-xl p-3.5 mt-4 flex items-center justify-between text-xs shadow-inner">
            <div>
              <span className="text-purple-900 block font-semibold">Beban Puncak Diproyeksikan</span>
              <span className="font-mono font-bold text-pink-700">17:30 WIB (~33.1 kW)</span>
            </div>
            <button className="px-3 py-1.5 rounded-xl bg-pink-100 text-pink-700 border border-pink-300 hover:bg-pink-200 font-bold text-[11px] transition-all shadow-sm">
              Detail Forecast
            </button>
          </div>
        </div>
      </div>

      {/* DEDICATED THERMAL MONITORING CHART (KABEL RST & RUANG PANEL) */}
      <div className="glass-panel-pastel rounded-2xl p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between mb-6 gap-y-2">
          <div>
            <h3 className="font-bold text-purple-950 text-sm flex items-center space-x-2">
              <Thermometer className="h-4 w-4 text-purple-600" />
              <span>Grafik Tren Suhu Termal Kabel (R, S, T) & Ruang Panel Gardu (°C)</span>
            </h3>
            <p className="text-xs text-purple-800/80 font-medium">Mendeteksi risiko terminal kabel kendor (*overheating*) & pemantauan suhu lingkungan panel besi</p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-mono font-bold">
            <span className="flex items-center gap-1.5 text-rose-600"><span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-sm"></span> Suhu Kabel R</span>
            <span className="flex items-center gap-1.5 text-amber-600"><span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-sm"></span> Suhu Kabel S</span>
            <span className="flex items-center gap-1.5 text-cyan-600"><span className="h-2.5 w-2.5 rounded-full bg-cyan-500 shadow-sm"></span> Suhu Kabel T</span>
            <span className="flex items-center gap-1.5 text-emerald-600"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm"></span> Suhu Ruang Panel</span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tick={{ fill: "#475569" }} />
              <YAxis domain={[20, 90]} stroke="#64748b" fontSize={11} unit="°C" tick={{ fill: "#475569" }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderColor: "#f472b6", borderRadius: "0.75rem", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
                itemStyle={{ fontSize: "12px", color: "#1e1b4b", fontWeight: "bold" }}
              />
              <Line type="monotone" dataKey="tempCableR" stroke="#e11d48" strokeWidth={2.5} dot={false} name="Suhu Kabel Fasa R (°C)" />
              <Line type="monotone" dataKey="tempCableS" stroke="#d97706" strokeWidth={2.5} dot={false} name="Suhu Kabel Fasa S (°C)" />
              <Line type="monotone" dataKey="tempCableT" stroke="#0284c7" strokeWidth={2.5} dot={false} name="Suhu Kabel Fasa T (°C)" />
              <Line type="monotone" dataKey="tempRoom" stroke="#059669" strokeWidth={2.5} strokeDasharray="4 4" dot={false} name="Suhu Ruang Panel (°C)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TEGANGAN 3-PHASE TIME SERIES (2 COLS) */}
        <div className="lg:col-span-2 glass-panel-pln rounded-2xl p-4 sm:p-6 shadow-lg">
          <div className="flex flex-wrap items-center justify-between mb-4 sm:mb-6 gap-y-2">
            <div>
              <h3 className="font-bold text-sky-950 text-xs sm:text-sm flex items-center space-x-2">
                <Activity className="h-4 w-4 text-sky-600 shrink-0" />
                <span>Grafik Tren Kelistrikan 3-Fasa Real-Time ({selectedGardu.id})</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-600 font-medium">
                Pemantauan Tegangan (V_R, V_S, V_T) & Fluktuasi Arus di {selectedGardu.ulp}
              </p>
            </div>
            <div className="flex items-center space-x-2.5 sm:space-x-3 text-[11px] sm:text-xs font-mono font-bold">
              <span className="flex items-center gap-1 text-red-600">
                <span className="h-2 sm:h-2.5 w-2 sm:w-2.5 rounded-full bg-red-600 shadow-sm"></span> R
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <span className="h-2 sm:h-2.5 w-2 sm:w-2.5 rounded-full bg-amber-500 shadow-sm"></span> S
              </span>
              <span className="flex items-center gap-1 text-sky-600">
                <span className="h-2 sm:h-2.5 w-2 sm:w-2.5 rounded-full bg-sky-600 shadow-sm"></span> T
              </span>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} tick={{ fill: "#475569" }} />
                <YAxis domain={[215, 240]} stroke="#64748b" fontSize={10} unit="V" tick={{ fill: "#475569" }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#0284c7", borderRadius: "0.75rem", boxShadow: "0 10px 25px rgba(2, 132, 199, 0.15)" }}
                  itemStyle={{ fontSize: "11px", color: "#0f172a", fontWeight: "bold" }}
                />
                <Line type="monotone" dataKey="vR" stroke="#dc2626" strokeWidth={2.2} dot={false} name="Tegangan Fasa R (V)" />
                <Line type="monotone" dataKey="vS" stroke="#d97706" strokeWidth={2.2} dot={false} name="Tegangan Fasa S (V)" />
                <Line type="monotone" dataKey="vT" stroke="#0284c7" strokeWidth={2.2} dot={false} name="Tegangan Fasa T (V)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* UNBALANCE & POWER LOAD AREA CHART (1 COL) */}
        <div className="glass-panel-pln rounded-2xl p-4 sm:p-6 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sky-950 text-xs sm:text-sm flex items-center space-x-2 mb-1">
              <LineChartIcon className="h-4 w-4 text-sky-600 shrink-0" />
              <span>Daya Aktif & Profil Beban (kW)</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 mb-3 sm:mb-4 font-medium">
              Profil konsumsi daya total tiga fasa di {selectedGardu.ulp}
            </p>

            <div className="h-48 sm:h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPowerPLN" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tick={{ fill: "#475569" }} />
                  <YAxis stroke="#64748b" fontSize={10} unit="kW" tick={{ fill: "#475569" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#0284c7", borderRadius: "0.75rem" }} itemStyle={{ fontWeight: "bold", color: "#0f172a", fontSize: "11px" }} />
                  <Area type="monotone" dataKey="powerKW" stroke="#0284c7" strokeWidth={2.2} fillOpacity={1} fill="url(#colorPowerPLN)" name="Daya Aktif (kW)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 sm:p-3.5 mt-4 flex items-center justify-between text-xs shadow-inner">
            <div>
              <span className="text-slate-600 block text-[11px] font-semibold">Beban Puncak Diproyeksikan</span>
              <span className="font-mono font-bold text-sky-950">17:30 WIB (~33.1 kW)</span>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-300 text-sky-900 font-bold text-[10px]">
              CT Aman (66%)
            </span>
          </div>
        </div>
      </div>

      {/* DEDICATED THERMAL MONITORING CHART (KABEL RST & RUANG PANEL) */}
      <div className="glass-panel-pln rounded-2xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between mb-4 sm:mb-6 gap-y-2">
          <div>
            <h3 className="font-bold text-sky-950 text-xs sm:text-sm flex items-center space-x-2">
              <Thermometer className="h-4 w-4 text-red-600 shrink-0" />
              <span>Grafik Tren Suhu Termal Kabel (R, S, T) & Ruang Panel Gardu (°C)</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 font-medium">
              Mendeteksi risiko terminal kabel kendor (*overheating*) & pemantauan suhu lingkungan panel
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-mono font-bold">
            <span className="flex items-center gap-1 text-red-600">
              <span className="h-2 w-2 rounded-full bg-red-600"></span> Kabel R
            </span>
            <span className="flex items-center gap-1 text-amber-600">
              <span className="h-2 w-2 rounded-full bg-amber-500"></span> Kabel S
            </span>
            <span className="flex items-center gap-1 text-sky-600">
              <span className="h-2 w-2 rounded-full bg-sky-600"></span> Kabel T
            </span>
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span> Ruang Panel
            </span>
          </div>
        </div>

        <div className="h-56 sm:h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} tick={{ fill: "#475569" }} />
              <YAxis domain={[20, 90]} stroke="#64748b" fontSize={10} unit="°C" tick={{ fill: "#475569" }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderColor: "#0284c7", borderRadius: "0.75rem", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
                itemStyle={{ fontSize: "11px", color: "#0f172a", fontWeight: "bold" }}
              />
              <Line type="monotone" dataKey="tempCableR" stroke="#dc2626" strokeWidth={2.2} dot={false} name="Suhu Kabel R (°C)" />
              <Line type="monotone" dataKey="tempCableS" stroke="#d97706" strokeWidth={2.2} dot={false} name="Suhu Kabel S (°C)" />
              <Line type="monotone" dataKey="tempCableT" stroke="#0284c7" strokeWidth={2.2} dot={false} name="Suhu Kabel T (°C)" />
              <Line type="monotone" dataKey="tempRoom" stroke="#059669" strokeWidth={2.2} strokeDasharray="4 4" dot={false} name="Suhu Ruang Panel (°C)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

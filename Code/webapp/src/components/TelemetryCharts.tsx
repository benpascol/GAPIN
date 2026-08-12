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
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-100 text-sm flex items-center space-x-2">
                <Activity className="h-4 w-4 text-cyan-400" />
                <span>Grafik Tren Kelistrikan 3-Fasa Real-Time ({selectedGardu.id})</span>
              </h3>
              <p className="text-xs text-slate-400">Pemantauan Tegangan (V_R, V_S, V_T) & Fluktuasi Arus di {selectedGardu.ulp}</p>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="flex items-center gap-1 text-rose-400"><span className="h-2 w-2 rounded-full bg-rose-500"></span> R</span>
              <span className="flex items-center gap-1 text-amber-400"><span className="h-2 w-2 rounded-full bg-amber-500"></span> S</span>
              <span className="flex items-center gap-1 text-cyan-400"><span className="h-2 w-2 rounded-full bg-cyan-500"></span> T</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis domain={[215, 240]} stroke="#64748b" fontSize={11} unit="V" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem" }}
                  itemStyle={{ fontSize: "12px", color: "#f8fafc" }}
                />
                <Line type="monotone" dataKey="vR" stroke="#f43f5e" strokeWidth={2} dot={false} name="Tegangan Fasa R (V)" />
                <Line type="monotone" dataKey="vS" stroke="#f59e0b" strokeWidth={2} dot={false} name="Tegangan Fasa S (V)" />
                <Line type="monotone" dataKey="vT" stroke="#06b6d4" strokeWidth={2} dot={false} name="Tegangan Fasa T (V)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* UNBALANCE & POWER LOAD AREA CHART (1 COL) */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-100 text-sm flex items-center space-x-2 mb-1">
              <LineChartIcon className="h-4 w-4 text-emerald-400" />
              <span>Daya Aktif & Profil Beban (kW)</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">Profil konsumsi daya total tiga fasa di {selectedGardu.ulp}</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} unit="kW" />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
                  <Area type="monotone" dataKey="powerKW" stroke="#06b6d4" fillOpacity={1} fill="url(#colorPower)" name="Daya Aktif (kW)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 mt-4 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400 block">Beban Puncak Diproyeksikan</span>
              <span className="font-mono font-bold text-amber-400">17:30 WIB (~33.1 kW)</span>
            </div>
            <button className="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/20 font-semibold text-[11px] transition-all">
              Detail Forecast
            </button>
          </div>
        </div>
      </div>

      {/* DEDICATED THERMAL MONITORING CHART (KABEL RST & RUANG PANEL) */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between mb-6 gap-y-2">
          <div>
            <h3 className="font-bold text-slate-100 text-sm flex items-center space-x-2">
              <Thermometer className="h-4 w-4 text-amber-400" />
              <span>Grafik Tren Suhu Termal Kabel (R, S, T) & Ruang Panel Gardu (°C)</span>
            </h3>
            <p className="text-xs text-slate-400">Mendeteksi risiko terminal kabel kendor (*overheating*) & pemantauan suhu lingkungan panel besi</p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-400"><span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span> Suhu Kabel R</span>
            <span className="flex items-center gap-1.5 text-amber-400"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span> Suhu Kabel S</span>
            <span className="flex items-center gap-1.5 text-cyan-400"><span className="h-2.5 w-2.5 rounded-full bg-cyan-500"></span> Suhu Kabel T</span>
            <span className="flex items-center gap-1.5 text-emerald-400"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Suhu Ruang Panel</span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
              <YAxis domain={[20, 90]} stroke="#64748b" fontSize={11} unit="°C" />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem" }}
                itemStyle={{ fontSize: "12px", color: "#f8fafc" }}
              />
              <Line type="monotone" dataKey="tempCableR" stroke="#f43f5e" strokeWidth={2} dot={false} name="Suhu Kabel Fasa R (°C)" />
              <Line type="monotone" dataKey="tempCableS" stroke="#f59e0b" strokeWidth={2} dot={false} name="Suhu Kabel Fasa S (°C)" />
              <Line type="monotone" dataKey="tempCableT" stroke="#06b6d4" strokeWidth={2} dot={false} name="Suhu Kabel Fasa T (°C)" />
              <Line type="monotone" dataKey="tempRoom" stroke="#10b981" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Suhu Ruang Panel (°C)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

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
        <div className="lg:col-span-2 glass-panel-pink rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between mb-6 gap-y-2">
            <div>
              <h3 className="font-bold text-pink-100 text-sm flex items-center space-x-2">
                <Activity className="h-4 w-4 text-pink-400" />
                <span>Grafik Tren Kelistrikan 3-Fasa Real-Time ({selectedGardu.id})</span>
              </h3>
              <p className="text-xs text-pink-200/70">Pemantauan Tegangan (V_R, V_S, V_T) & Fluktuasi Arus di {selectedGardu.ulp}</p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-rose-300"><span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span> R</span>
              <span className="flex items-center gap-1.5 text-amber-300"><span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50"></span> S</span>
              <span className="flex items-center gap-1.5 text-cyan-300"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50"></span> T</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a113a" />
                <XAxis dataKey="time" stroke="#f472b6" fontSize={11} tick={{ fill: "#fbcfe8" }} />
                <YAxis domain={[215, 240]} stroke="#f472b6" fontSize={11} unit="V" tick={{ fill: "#fbcfe8" }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e0b2e", borderColor: "#f472b6", borderRadius: "0.75rem", boxShadow: "0 10px 25px rgba(0,0,0,0.5)" }}
                  itemStyle={{ fontSize: "12px", color: "#fdf4ff" }}
                />
                <Line type="monotone" dataKey="vR" stroke="#f43f5e" strokeWidth={2.5} dot={false} name="Tegangan Fasa R (V)" />
                <Line type="monotone" dataKey="vS" stroke="#fbbf24" strokeWidth={2.5} dot={false} name="Tegangan Fasa S (V)" />
                <Line type="monotone" dataKey="vT" stroke="#38bdf8" strokeWidth={2.5} dot={false} name="Tegangan Fasa T (V)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* UNBALANCE & POWER LOAD AREA CHART (1 COL) */}
        <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-pink-100 text-sm flex items-center space-x-2 mb-1">
              <LineChartIcon className="h-4 w-4 text-fuchsia-300" />
              <span>Daya Aktif & Profil Beban (kW)</span>
            </h3>
            <p className="text-xs text-pink-200/70 mb-4">Profil konsumsi daya total tiga fasa di {selectedGardu.ulp}</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPowerPink" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#831843" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a113a" />
                  <XAxis dataKey="time" stroke="#f472b6" fontSize={10} tick={{ fill: "#fbcfe8" }} />
                  <YAxis stroke="#f472b6" fontSize={10} unit="kW" tick={{ fill: "#fbcfe8" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#1e0b2e", borderColor: "#ec4899", borderRadius: "0.75rem" }} />
                  <Area type="monotone" dataKey="powerKW" stroke="#f472b6" strokeWidth={2} fillOpacity={1} fill="url(#colorPowerPink)" name="Daya Aktif (kW)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-purple-950/80 border border-pink-400/30 rounded-xl p-3.5 mt-4 flex items-center justify-between text-xs">
            <div>
              <span className="text-pink-200/80 block">Beban Puncak Diproyeksikan</span>
              <span className="font-mono font-bold text-amber-300">17:30 WIB (~33.1 kW)</span>
            </div>
            <button className="px-3 py-1.5 rounded-xl bg-pink-500/20 text-pink-300 border border-pink-400/40 hover:bg-pink-500/30 font-bold text-[11px] transition-all shadow-md shadow-pink-500/20">
              Detail Forecast
            </button>
          </div>
        </div>
      </div>

      {/* DEDICATED THERMAL MONITORING CHART (KABEL RST & RUANG PANEL) */}
      <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between mb-6 gap-y-2">
          <div>
            <h3 className="font-bold text-pink-100 text-sm flex items-center space-x-2">
              <Thermometer className="h-4 w-4 text-amber-300" />
              <span>Grafik Tren Suhu Termal Kabel (R, S, T) & Ruang Panel Gardu (°C)</span>
            </h3>
            <p className="text-xs text-pink-200/70">Mendeteksi risiko terminal kabel kendor (*overheating*) & pemantauan suhu lingkungan panel besi</p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-300"><span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span> Suhu Kabel R</span>
            <span className="flex items-center gap-1.5 text-amber-300"><span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50"></span> Suhu Kabel S</span>
            <span className="flex items-center gap-1.5 text-cyan-300"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50"></span> Suhu Kabel T</span>
            <span className="flex items-center gap-1.5 text-emerald-300"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50"></span> Suhu Ruang Panel</span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a113a" />
              <XAxis dataKey="time" stroke="#f472b6" fontSize={11} tick={{ fill: "#fbcfe8" }} />
              <YAxis domain={[20, 90]} stroke="#f472b6" fontSize={11} unit="°C" tick={{ fill: "#fbcfe8" }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e0b2e", borderColor: "#f472b6", borderRadius: "0.75rem", boxShadow: "0 10px 25px rgba(0,0,0,0.5)" }}
                itemStyle={{ fontSize: "12px", color: "#fdf4ff" }}
              />
              <Line type="monotone" dataKey="tempCableR" stroke="#f43f5e" strokeWidth={2.5} dot={false} name="Suhu Kabel Fasa R (°C)" />
              <Line type="monotone" dataKey="tempCableS" stroke="#fbbf24" strokeWidth={2.5} dot={false} name="Suhu Kabel Fasa S (°C)" />
              <Line type="monotone" dataKey="tempCableT" stroke="#38bdf8" strokeWidth={2.5} dot={false} name="Suhu Kabel Fasa T (°C)" />
              <Line type="monotone" dataKey="tempRoom" stroke="#34d399" strokeWidth={2.5} strokeDasharray="4 4" dot={false} name="Suhu Ruang Panel (°C)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

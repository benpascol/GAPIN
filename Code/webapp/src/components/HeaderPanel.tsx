import React from "react";
import { Zap, Radio, ShieldCheck, MapPin, Globe, Sliders, Signal, Clock, Wifi } from "lucide-react";

export interface Gardu {
  id: string;
  name: string;
  ulp: string;
  location: string;
  ctRatio: string;
  feeder: string;
}

interface HeaderPanelProps {
  selectedGardu: Gardu;
  garduList: Gardu[];
  setSelectedGardu: (g: Gardu) => void;
  isLive: boolean;
  setIsLive: (live: boolean) => void;
  lastUpdated: string;
}

export default function HeaderPanel({
  selectedGardu,
  garduList,
  setSelectedGardu,
  isLive,
  setIsLive,
  lastUpdated
}: HeaderPanelProps) {
  return (
    <>
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="h-5 w-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  GAPIN <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">PLN UP3 Mojokerto</span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 font-mono">Monitoring Gardu Pintar (10 ULP: Mojokerto, Mojosari, Pacet, Mojoagung, Jombang, Ngoro, Ploso, Kertosono, Nganjuk, Warujayeng)</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <select
                value={selectedGardu.id}
                onChange={(e) => {
                  const g = garduList.find((item) => item.id === e.target.value);
                  if (g) setSelectedGardu(g);
                }}
                className="bg-slate-800/90 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none cursor-pointer font-medium"
              >
                {garduList.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} - {g.ulp} ({g.id})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                isLive
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-amber-500/10 border-amber-500/30 text-amber-400"
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${isLive ? "animate-pulse" : ""}`} />
              <span>{isLive ? "LIVE STREAM" : "PAUSED"}</span>
            </button>

            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
              <Wifi className="h-4 w-4 text-amber-400" />
              <span>SIM IoT (IM3): <strong>1.62 GB</strong> / 2.00 GB</span>
            </div>

            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>QUALITY: VALID</span>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-slate-900/60 border-b border-slate-800/70 px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-xs text-slate-400 gap-y-2">
          <div className="flex items-center space-x-6">
            <span className="flex items-center space-x-1.5">
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              <span>ULP: <strong className="text-slate-200">{selectedGardu.ulp}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-500" />
              <span>Lokasi: <strong className="text-slate-200">{selectedGardu.location}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Sliders className="h-3.5 w-3.5 text-slate-500" />
              <span>Penyulang / CT: <strong className="text-slate-200">{selectedGardu.feeder} ({selectedGardu.ctRatio})</strong></span>
            </span>
          </div>

          <div className="flex items-center space-x-6 font-mono">
            <span className="flex items-center space-x-1.5 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800">
              <Wifi className="h-3.5 w-3.5 text-yellow-400" />
              <span className="text-slate-300">Indosat M2M: <strong className="text-yellow-400">1.62 GB Sisa Kuota (81%)</strong></span>
            </span>
            <span className="flex items-center space-x-1">
              <Signal className="h-3.5 w-3.5 text-emerald-400" />
              <span>4G LTE (-73 dBm)</span>
            </span>
            <span className="flex items-center space-x-1">
              <Clock className="h-3.5 w-3.5 text-cyan-400" />
              <span>RTC: {lastUpdated} WIB</span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

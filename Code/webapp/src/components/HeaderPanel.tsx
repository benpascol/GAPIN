import React from "react";
import { Zap, Radio, ShieldCheck, MapPin, Globe, Sliders, Signal, Clock, Wifi, Server, ChevronDown, Database } from "lucide-react";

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
  mqttConnected?: boolean;
}

export default function HeaderPanel({
  selectedGardu,
  garduList,
  setSelectedGardu,
  isLive,
  setIsLive,
  lastUpdated,
  mqttConnected = false
}: HeaderPanelProps) {
  return (
    <>
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-md sticky top-0 z-50 py-3 shadow-xl shadow-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Title */}
          <div className="flex items-center space-x-3.5">
            <div className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="h-6 w-6 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-extrabold text-xl tracking-wider bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  GAPIN
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-semibold">
                  PLN UP3 Mojokerto
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Sistem Monitoring Gardu Pintar (10 ULP)
              </p>
            </div>
          </div>

          {/* Quick Action Badges */}
          <div className="flex items-center flex-wrap gap-2.5 md:justify-end">
            
            {/* MQTT Server Status Badge */}
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              mqttConnected
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-sm shadow-emerald-500/10"
                : "bg-amber-500/10 border-amber-500/30 text-amber-400"
            }`}>
              <Server className={`h-4 w-4 ${mqttConnected ? "animate-pulse" : ""}`} />
              <span>{mqttConnected ? "MQTT CLOUD: ONLINE 🌐" : "MQTT: CONNECTING..."}</span>
            </div>

            {/* Live Stream Toggle */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                isLive
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                  : "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
              }`}
            >
              <Radio className={`h-4 w-4 ${isLive ? "animate-pulse" : ""}`} />
              <span>{isLive ? "LIVE STREAM" : "PAUSED"}</span>
            </button>

            {/* SIM IoT Quota Badge */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
              <Database className="h-4 w-4 text-amber-400" />
              <span>Sisa Kuota: <strong>1.62 GB (81%)</strong></span>
            </div>

            {/* Data Quality Badge */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>QUALITY: VALID</span>
            </div>
          </div>
        </div>
      </header>

      {/* Secondary Bar: Gardu Selector & Network Metadata */}
      <div className="bg-slate-900/80 border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between text-xs text-slate-300 gap-3">
          
          {/* Gardu Dropdown Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            <span className="font-semibold text-slate-400 uppercase tracking-wider text-[11px]">Gardu:</span>
            <div className="relative inline-block">
              <select
                value={selectedGardu.id}
                onChange={(e) => {
                  const g = garduList.find((item) => item.id === e.target.value);
                  if (g) setSelectedGardu(g);
                }}
                className="appearance-none bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold rounded-lg pl-3 pr-8 py-1.5 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none cursor-pointer hover:bg-slate-750 transition-colors shadow-inner"
              >
                {garduList.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} — {g.ulp} ({g.id})
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Location & Feeder Info */}
          <div className="flex items-center flex-wrap gap-x-5 gap-y-1 text-slate-400 font-medium">
            <span className="flex items-center space-x-1.5">
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              <span>ULP: <strong className="text-slate-200">{selectedGardu.ulp}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>Lokasi: <strong className="text-slate-200">{selectedGardu.location}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Sliders className="h-3.5 w-3.5 text-slate-400" />
              <span>Penyulang / CT: <strong className="text-slate-200">{selectedGardu.feeder} ({selectedGardu.ctRatio})</strong></span>
            </span>
          </div>

          {/* Network Health: Kuota, Sinyal 4G, & RTC */}
          <div className="flex items-center flex-wrap gap-2.5 font-mono text-[11px]">
            <span className="flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md text-amber-300 font-semibold">
              <Wifi className="h-3.5 w-3.5 text-amber-400" />
              <span>Indosat M2M: <strong>1.62 GB Sisa Kuota (81%)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/25">
              <Signal className="h-3.5 w-3.5 text-emerald-400" />
              <span>Sinyal 4G: <strong>-73 dBm (Sangat Baik)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-cyan-400 font-semibold bg-cyan-500/10 px-2.5 py-1 rounded-md border border-cyan-500/25">
              <Clock className="h-3.5 w-3.5 text-cyan-400" />
              <span>RTC: <strong>{lastUpdated} WIB</strong></span>
            </span>
          </div>

        </div>
      </div>
    </>
  );
}

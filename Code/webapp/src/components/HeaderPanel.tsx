import React from "react";
import { Zap, Radio, ShieldCheck, MapPin, Globe, Sliders, Signal, Clock, Wifi, Server, ChevronDown, Database, Sparkles } from "lucide-react";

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
      <header className="border-b border-purple-200/80 bg-white/85 backdrop-blur-xl sticky top-0 z-50 py-3.5 shadow-lg shadow-pink-100/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Title - Soft Light Pastel Theme */}
          <div className="flex items-center space-x-3.5">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-tr from-pink-400 via-purple-400 to-indigo-400 p-0.5 shadow-md shadow-pink-300/40">
              <div className="h-full w-full bg-white rounded-[14px] flex items-center justify-center border border-pink-200">
                <Zap className="h-6 w-6 text-pink-500 animate-pulse drop-shadow-[0_2px_8px_rgba(236,72,153,0.4)]" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-black text-2xl tracking-wider bg-gradient-to-r from-purple-950 via-pink-700 to-purple-900 bg-clip-text text-transparent pastel-glow-text">
                  GAPIN
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700 border border-pink-300/80 font-bold tracking-wide shadow-sm flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-pink-500" />
                  PLN UP3 Mojokerto
                </span>
              </div>
              <p className="text-xs text-purple-900/70 font-semibold mt-0.5 tracking-tight">
                Monitoring Gardu Pintar (10 ULP)
              </p>
            </div>
          </div>

          {/* Quick Action Badges */}
          <div className="flex items-center flex-wrap gap-2.5 md:justify-end">
            
            {/* MQTT Server Status Badge */}
            <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              mqttConnected
                ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm"
                : "bg-amber-50 border-amber-300 text-amber-700"
            }`}>
              <Server className={`h-4 w-4 ${mqttConnected ? "animate-pulse" : ""}`} />
              <span>{mqttConnected ? "MQTT CLOUD: ONLINE 🌐" : "MQTT: CONNECTING..."}</span>
            </div>

            {/* Live Stream Toggle */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                isLive
                  ? "bg-purple-100/90 border-purple-300 text-purple-800 hover:bg-purple-200/80 shadow-sm"
                  : "bg-amber-100/90 border-amber-300 text-amber-800 hover:bg-amber-200/80"
              }`}
            >
              <Radio className={`h-4 w-4 ${isLive ? "animate-pulse text-purple-600" : ""}`} />
              <span>{isLive ? "LIVE STREAM" : "PAUSED"}</span>
            </button>

            {/* SIM IoT Quota Badge */}
            <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-pink-100/90 border border-pink-300 text-pink-800 text-xs font-bold shadow-sm">
              <Database className="h-4 w-4 text-pink-600" />
              <span>Sisa Kuota: <strong>1.62 GB (81%)</strong></span>
            </div>

            {/* Data Quality Badge */}
            <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-100/90 border border-indigo-300 text-indigo-800 text-xs font-bold shadow-sm">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              <span>QUALITY: VALID</span>
            </div>
          </div>
        </div>
      </header>

      {/* Secondary Bar: Gardu Selector & Network Metadata */}
      <div className="bg-purple-50/70 border-b border-purple-200/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between text-xs text-purple-950 gap-3">
          
          {/* Gardu Dropdown Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            <span className="font-bold text-purple-900 uppercase tracking-wider text-[11px]">Gardu:</span>
            <div className="relative inline-block">
              <select
                value={selectedGardu.id}
                onChange={(e) => {
                  const g = garduList.find((item) => item.id === e.target.value);
                  if (g) setSelectedGardu(g);
                }}
                className="appearance-none bg-white border border-purple-300 text-purple-950 text-xs font-bold rounded-xl pl-3.5 pr-9 py-2 focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none cursor-pointer hover:bg-pink-50/50 transition-colors shadow-sm"
              >
                {garduList.map((g) => (
                  <option key={g.id} value={g.id} className="bg-white text-purple-950">
                    {g.name} — {g.ulp} ({g.id})
                  </option>
                ))}
              </select>
              <ChevronDown className="h-4 w-4 text-purple-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Location & Feeder Info */}
          <div className="flex items-center flex-wrap gap-x-5 gap-y-1 text-purple-900/80 font-semibold">
            <span className="flex items-center space-x-1.5">
              <MapPin className="h-3.5 w-3.5 text-pink-600" />
              <span>ULP: <strong className="text-purple-950 font-bold">{selectedGardu.ulp}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Globe className="h-3.5 w-3.5 text-purple-600" />
              <span>Lokasi: <strong className="text-purple-950 font-bold">{selectedGardu.location}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Sliders className="h-3.5 w-3.5 text-indigo-600" />
              <span>Penyulang / CT: <strong className="text-purple-950 font-bold">{selectedGardu.feeder} ({selectedGardu.ctRatio})</strong></span>
            </span>
          </div>

          {/* Network Health: Kuota, Sinyal 4G, & RTC */}
          <div className="flex items-center flex-wrap gap-2.5 font-mono text-[11px]">
            <span className="flex items-center space-x-1.5 bg-pink-100/90 border border-pink-300 px-3 py-1 rounded-lg text-pink-900 font-bold shadow-sm">
              <Wifi className="h-3.5 w-3.5 text-pink-600" />
              <span>Indosat M2M: <strong className="text-pink-700">1.62 GB Sisa (81%)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-emerald-800 font-bold bg-emerald-100/90 px-3 py-1 rounded-lg border border-emerald-300 shadow-sm">
              <Signal className="h-3.5 w-3.5 text-emerald-600" />
              <span>Sinyal 4G: <strong>-73 dBm (Sangat Baik)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-purple-900 font-bold bg-purple-100/90 px-3 py-1 rounded-lg border border-purple-300 shadow-sm">
              <Clock className="h-3.5 w-3.5 text-purple-600" />
              <span>RTC: <strong>{lastUpdated} WIB</strong></span>
            </span>
          </div>

        </div>
      </div>
    </>
  );
}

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
      <header className="border-b border-pink-500/25 bg-gradient-to-r from-purple-950/90 via-fuchsia-950/80 to-pink-950/90 backdrop-blur-xl sticky top-0 z-50 py-3.5 shadow-2xl shadow-pink-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Title - Vibrant Pink Colorful Theme */}
          <div className="flex items-center space-x-3.5">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-400 to-purple-500 p-0.5 shadow-lg shadow-pink-500/30">
              <div className="h-full w-full bg-purple-950 rounded-[14px] flex items-center justify-center border border-pink-400/40">
                <Zap className="h-6 w-6 text-pink-300 animate-pulse drop-shadow-[0_0_10px_rgba(244,114,182,0.9)]" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-black text-2xl tracking-wider bg-gradient-to-r from-pink-200 via-rose-100 to-fuchsia-200 bg-clip-text text-transparent pink-glow-text">
                  GAPIN
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-400/40 font-bold tracking-wide shadow-sm shadow-pink-500/20 flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-pink-300" />
                  PLN UP3 Mojokerto
                </span>
              </div>
              <p className="text-xs text-pink-200/80 font-mono mt-0.5 tracking-tight">
                Monitoring Gardu Pintar (10 ULP)
              </p>
            </div>
          </div>

          {/* Quick Action Badges */}
          <div className="flex items-center flex-wrap gap-2.5 md:justify-end">
            
            {/* MQTT Server Status Badge */}
            <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              mqttConnected
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-md shadow-emerald-500/20"
                : "bg-amber-500/20 border-amber-400/50 text-amber-300"
            }`}>
              <Server className={`h-4 w-4 ${mqttConnected ? "animate-pulse" : ""}`} />
              <span>{mqttConnected ? "MQTT CLOUD: ONLINE 🌐" : "MQTT: CONNECTING..."}</span>
            </div>

            {/* Live Stream Toggle */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                isLive
                  ? "bg-pink-500/20 border-pink-400/50 text-pink-300 hover:bg-pink-500/30 shadow-md shadow-pink-500/20"
                  : "bg-amber-500/20 border-amber-400/50 text-amber-300 hover:bg-amber-500/30"
              }`}
            >
              <Radio className={`h-4 w-4 ${isLive ? "animate-pulse text-pink-300" : ""}`} />
              <span>{isLive ? "LIVE STREAM" : "PAUSED"}</span>
            </button>

            {/* SIM IoT Quota Badge */}
            <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-purple-500/20 border border-purple-400/50 text-purple-200 text-xs font-bold shadow-md shadow-purple-500/20">
              <Database className="h-4 w-4 text-purple-300" />
              <span>Sisa Kuota: <strong>1.62 GB (81%)</strong></span>
            </div>

            {/* Data Quality Badge */}
            <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 text-xs font-bold shadow-md shadow-fuchsia-500/20">
              <ShieldCheck className="h-4 w-4 text-fuchsia-300" />
              <span>QUALITY: VALID</span>
            </div>
          </div>
        </div>
      </header>

      {/* Secondary Bar: Gardu Selector & Network Metadata */}
      <div className="bg-purple-950/40 border-b border-pink-500/20 backdrop-blur-lg px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between text-xs text-pink-100 gap-3">
          
          {/* Gardu Dropdown Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            <span className="font-bold text-pink-300 uppercase tracking-wider text-[11px]">Gardu:</span>
            <div className="relative inline-block">
              <select
                value={selectedGardu.id}
                onChange={(e) => {
                  const g = garduList.find((item) => item.id === e.target.value);
                  if (g) setSelectedGardu(g);
                }}
                className="appearance-none bg-purple-900/80 border border-pink-400/40 text-pink-100 text-xs font-bold rounded-xl pl-3.5 pr-9 py-2 focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none cursor-pointer hover:bg-purple-850 transition-colors shadow-inner"
              >
                {garduList.map((g) => (
                  <option key={g.id} value={g.id} className="bg-purple-950 text-pink-100">
                    {g.name} — {g.ulp} ({g.id})
                  </option>
                ))}
              </select>
              <ChevronDown className="h-4 w-4 text-pink-300 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Location & Feeder Info */}
          <div className="flex items-center flex-wrap gap-x-5 gap-y-1 text-pink-200/80 font-medium">
            <span className="flex items-center space-x-1.5">
              <MapPin className="h-3.5 w-3.5 text-pink-400" />
              <span>ULP: <strong className="text-pink-100 font-semibold">{selectedGardu.ulp}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Globe className="h-3.5 w-3.5 text-purple-400" />
              <span>Lokasi: <strong className="text-pink-100 font-semibold">{selectedGardu.location}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Sliders className="h-3.5 w-3.5 text-fuchsia-400" />
              <span>Penyulang / CT: <strong className="text-pink-100 font-semibold">{selectedGardu.feeder} ({selectedGardu.ctRatio})</strong></span>
            </span>
          </div>

          {/* Network Health: Kuota, Sinyal 4G, & RTC */}
          <div className="flex items-center flex-wrap gap-2.5 font-mono text-[11px]">
            <span className="flex items-center space-x-1.5 bg-pink-500/15 border border-pink-400/35 px-3 py-1 rounded-lg text-pink-200 font-semibold">
              <Wifi className="h-3.5 w-3.5 text-pink-300" />
              <span>Indosat M2M: <strong className="text-pink-300">1.62 GB Sisa (81%)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-emerald-300 font-semibold bg-emerald-500/15 px-3 py-1 rounded-lg border border-emerald-400/35">
              <Signal className="h-3.5 w-3.5 text-emerald-400" />
              <span>Sinyal 4G: <strong>-73 dBm (Sangat Baik)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-fuchsia-300 font-semibold bg-fuchsia-500/15 px-3 py-1 rounded-lg border border-fuchsia-400/35">
              <Clock className="h-3.5 w-3.5 text-fuchsia-300" />
              <span>RTC: <strong>{lastUpdated} WIB</strong></span>
            </span>
          </div>

        </div>
      </div>
    </>
  );
}

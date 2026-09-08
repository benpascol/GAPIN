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
  gdriveConnected?: boolean;
}

export default function HeaderPanel({
  selectedGardu,
  garduList,
  setSelectedGardu,
  isLive,
  setIsLive,
  lastUpdated,
  mqttConnected = false,
  gdriveConnected = false
}: HeaderPanelProps) {
  return (
    <>
      {/* Primary Header Bar: PLN Official Corporate Theme */}
      <header className="border-b-2 border-sky-400 bg-gradient-to-r from-[#002f56] via-[#004f87] to-[#0070b8] text-white sticky top-0 z-50 py-3.5 shadow-xl shadow-sky-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Title - Official PLN Identity (Yellow Box, Red Bolt, PLN Blue) */}
          <div className="flex items-center space-x-3.5">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-yellow-400 p-0.5 shadow-md shadow-yellow-400/40 flex items-center justify-center border-2 border-yellow-300">
              <div className="h-full w-full bg-yellow-400 rounded-lg flex items-center justify-center relative overflow-hidden">
                {/* Simulated Blue Waves */}
                <div className="absolute inset-x-0 bottom-1 flex flex-col items-center gap-0.5 opacity-80">
                  <div className="w-8 h-1 bg-sky-500 rounded-full"></div>
                  <div className="w-8 h-1 bg-sky-500 rounded-full"></div>
                </div>
                {/* Red Lightning Bolt */}
                <Zap className="h-7 w-7 text-red-600 fill-red-600 z-10 drop-shadow-md animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-black text-2xl tracking-wider text-white drop-shadow-md">
                  GAPIN
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-yellow-400 text-slate-900 font-extrabold tracking-wide shadow-sm flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-red-600" />
                  PT PLN (Persero)
                </span>
              </div>
              <p className="text-xs text-sky-100 font-medium mt-0.5 tracking-tight">
                Monitoring Gardu Pintar PLN UP3 Mojokerto (10 ULP)
              </p>
            </div>
          </div>

          {/* Quick Action Badges */}
          <div className="flex items-center flex-wrap gap-2.5 md:justify-end">
            
            {/* MQTT Server Status Badge */}
            <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              mqttConnected
                ? "bg-emerald-500/20 border-emerald-300 text-emerald-200 shadow-sm"
                : "bg-amber-500/20 border-amber-300 text-amber-200"
            }`}>
              <Server className={`h-4 w-4 ${mqttConnected ? "animate-pulse" : ""}`} />
              <span>{mqttConnected ? "MQTT CLOUD: ONLINE 🌐" : "MQTT: CONNECTING..."}</span>
            </div>

            {/* Live Stream Toggle */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                isLive
                  ? "bg-yellow-400 border-yellow-300 text-slate-950 hover:bg-yellow-300 shadow-sm"
                  : "bg-amber-500/20 border-amber-300 text-amber-200 hover:bg-amber-500/30"
              }`}
            >
              <Radio className={`h-4 w-4 ${isLive ? "animate-pulse text-red-600" : ""}`} />
              <span>{isLive ? "LIVE STREAM" : "PAUSED"}</span>
            </button>

            {/* SIM IoT Quota Badge */}
            <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-sky-800/80 border border-sky-400 text-sky-100 text-xs font-bold shadow-sm">
              <Database className="h-4 w-4 text-yellow-400" />
              <span>Sisa Kuota: <strong>1.62 GB (81%)</strong></span>
            </div>

            {/* Google Drive OAuth Connection / Active Status Button */}
            {gdriveConnected ? (
              <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-300 text-emerald-200 text-xs font-bold shadow-sm">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>GDRIVE BACKUP: ACTIVE ✅</span>
              </div>
            ) : (
              <a
                href="http://localhost:5000/api/auth/google/login"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-white text-slate-900 border border-yellow-400 hover:bg-yellow-100 text-xs font-bold shadow-md transition-all cursor-pointer"
              >
                <Globe className="h-4 w-4 text-sky-600" />
                <span>Hubungkan GDrive PLN</span>
              </a>
            )}

            {/* Data Quality Badge */}
            <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-sky-800/80 border border-sky-400 text-sky-100 text-xs font-bold shadow-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>QUALITY: VALID</span>
            </div>
          </div>
        </div>
      </header>

      {/* Secondary Bar: Gardu Selector & Network Metadata */}
      <div className="bg-sky-50 border-b border-sky-200 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between text-xs text-slate-800 gap-3">
          
          {/* Gardu Dropdown Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            <span className="font-bold text-sky-900 uppercase tracking-wider text-[11px]">Gardu:</span>
            <div className="relative inline-block">
              <select
                value={selectedGardu.id}
                onChange={(e) => {
                  const g = garduList.find((item) => item.id === e.target.value);
                  if (g) setSelectedGardu(g);
                }}
                className="appearance-none bg-white border border-sky-300 text-sky-950 text-xs font-bold rounded-xl pl-3.5 pr-9 py-2 focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none cursor-pointer hover:bg-sky-100/50 transition-colors shadow-sm"
              >
                {garduList.map((g) => (
                  <option key={g.id} value={g.id} className="bg-white text-slate-900">
                    {g.name} — {g.ulp} ({g.id})
                  </option>
                ))}
              </select>
              <ChevronDown className="h-4 w-4 text-sky-700 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Location & Feeder Info */}
          <div className="flex items-center flex-wrap gap-x-5 gap-y-1 text-slate-700 font-semibold">
            <span className="flex items-center space-x-1.5">
              <MapPin className="h-3.5 w-3.5 text-sky-600" />
              <span>ULP: <strong className="text-slate-900 font-bold">{selectedGardu.ulp}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Globe className="h-3.5 w-3.5 text-sky-600" />
              <span>Lokasi: <strong className="text-slate-900 font-bold">{selectedGardu.location}</strong></span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Sliders className="h-3.5 w-3.5 text-red-600" />
              <span>Penyulang / CT: <strong className="text-slate-900 font-bold">{selectedGardu.feeder} ({selectedGardu.ctRatio})</strong></span>
            </span>
          </div>

          {/* Network Health: Kuota, Sinyal 4G, & RTC */}
          <div className="flex items-center flex-wrap gap-2.5 font-mono text-[11px]">
            <span className="flex items-center space-x-1.5 bg-yellow-100 border border-yellow-300 px-3 py-1 rounded-lg text-slate-900 font-bold shadow-sm">
              <Wifi className="h-3.5 w-3.5 text-amber-600" />
              <span>Indosat M2M: <strong className="text-sky-800">1.62 GB Sisa (81%)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-emerald-800 font-bold bg-emerald-100 px-3 py-1 rounded-lg border border-emerald-300 shadow-sm">
              <Signal className="h-3.5 w-3.5 text-emerald-600" />
              <span>Sinyal 4G: <strong>-73 dBm (Sangat Baik)</strong></span>
            </span>
            <span className="flex items-center space-x-1.5 text-sky-900 font-bold bg-sky-100 px-3 py-1 rounded-lg border border-sky-300 shadow-sm">
              <Clock className="h-3.5 w-3.5 text-sky-600" />
              <span>RTC: <strong>{lastUpdated} WIB</strong></span>
            </span>
          </div>

        </div>
      </div>
    </>
  );
}

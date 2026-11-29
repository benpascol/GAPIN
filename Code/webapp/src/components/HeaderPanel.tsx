import React, { useState } from "react";
import {
  Zap,
  Radio,
  ShieldCheck,
  MapPin,
  Globe,
  Sliders,
  Signal,
  Clock,
  Wifi,
  Server,
  ChevronDown,
  Database,
  Sparkles,
  ShieldAlert,
  FileDown,
  FileSpreadsheet,
  FileText,
  Map,
} from "lucide-react";

export interface Gardu {
  id: string;
  name: string;
  ulp: string;
  location: string;
  ctRatio: string;
  feeder: string;
  trafoKva?: number;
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
  onOpenAlerts?: () => void;
  onOpenMap?: () => void;
  onExportPDF?: () => void;
  onExportCSV?: () => void;
  alertCount?: { critical: number; warning: number };
}

export default function HeaderPanel({
  selectedGardu,
  garduList,
  setSelectedGardu,
  isLive,
  setIsLive,
  lastUpdated,
  mqttConnected = false,
  gdriveConnected = false,
  onOpenAlerts,
  onOpenMap,
  onExportPDF,
  onExportCSV,
  alertCount = { critical: 0, warning: 0 },
}: HeaderPanelProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);

  const totalAlerts = alertCount.critical + alertCount.warning;

  return (
    <>
      {/* Primary Header Bar: PLN Official Corporate Theme */}
      <header className="border-b-2 border-sky-400 bg-gradient-to-r from-[#002f56] via-[#004f87] to-[#0070b8] text-white sticky top-0 z-40 py-2.5 sm:py-3.5 shadow-xl shadow-sky-900/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          
          {/* Brand & Title - Official PLN Identity (Yellow Box, Red Bolt, PLN Blue) */}
          <div className="flex items-center justify-between md:justify-start">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 sm:h-12 sm:w-12 shrink-0 rounded-xl bg-yellow-400 p-0.5 shadow-md shadow-yellow-400/40 flex items-center justify-center border-2 border-yellow-300">
                <div className="h-full w-full bg-yellow-400 rounded-lg flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-x-0 bottom-1 flex flex-col items-center gap-0.5 opacity-80">
                    <div className="w-7 sm:w-8 h-1 bg-sky-500 rounded-full"></div>
                    <div className="w-7 sm:w-8 h-1 bg-sky-500 rounded-full"></div>
                  </div>
                  <Zap className="h-6 w-6 sm:h-7 sm:w-7 text-red-600 fill-red-600 z-10 drop-shadow-md animate-pulse" />
                </div>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="font-black text-xl sm:text-2xl tracking-wider text-white drop-shadow-md">
                    GAPIN
                  </h1>
                  <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-yellow-400 text-slate-900 font-extrabold tracking-wide shadow-sm flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-red-600" />
                    PT PLN (Persero)
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-sky-100 font-medium mt-0.5 tracking-tight line-clamp-1">
                  Monitoring Gardu Pintar PLN UP3 Mojokerto
                </p>
              </div>
            </div>

            {/* Mobile-only Quick Action Icon Tray */}
            <div className="flex items-center space-x-1.5 md:hidden">
              {/* Alert Center Trigger */}
              <button
                onClick={onOpenAlerts}
                className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-sky-300/40 text-white transition-all shadow-sm"
                title="Pusat Peringatan & K3"
              >
                <ShieldAlert className="h-5 w-5 text-yellow-300" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-600 text-[10px] font-black flex items-center justify-center border border-white">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {/* Map Trigger */}
              <button
                onClick={onOpenMap}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-sky-300/40 text-white transition-all shadow-sm"
                title="Peta GIS Gardu"
              >
                <Map className="h-5 w-5 text-sky-200" />
              </button>
            </div>
          </div>

          {/* Quick Action Buttons (Desktop and Tablet) */}
          <div className="flex items-center flex-wrap gap-2 md:justify-end">
            
            {/* Alert Center Trigger Button */}
            <button
              onClick={onOpenAlerts}
              className="relative hidden sm:flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all bg-white/10 hover:bg-white/20 border-yellow-300/70 text-white shadow-sm"
            >
              <ShieldAlert className="h-4 w-4 text-yellow-300" />
              <span>Pusat K3 & Alert</span>
              {totalAlerts > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-extrabold">
                  {totalAlerts}
                </span>
              )}
            </button>

            {/* GIS Map Trigger Button */}
            <button
              onClick={onOpenMap}
              className="hidden sm:flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all bg-white/10 hover:bg-white/20 border-sky-300/60 text-sky-100 shadow-sm"
            >
              <MapPin className="h-4 w-4 text-yellow-300" />
              <span>Peta GIS</span>
            </button>

            {/* Export Dropdown Button */}
            <div className="relative">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all bg-white text-slate-900 border-yellow-400 hover:bg-yellow-50 shadow-md"
              >
                <FileDown className="h-4 w-4 text-sky-700" />
                <span>Cetak Laporan</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-600" />
              </button>

              {showExportMenu && (
                <div
                  className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-sky-200 py-1.5 z-50 text-xs text-slate-800 animate-in fade-in zoom-in-95 duration-150"
                  onMouseLeave={() => setShowExportMenu(false)}
                >
                  <button
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportPDF?.();
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-sky-50 flex items-center space-x-2 font-bold text-slate-800"
                  >
                    <FileText className="h-4 w-4 text-red-600" />
                    <span>Unduh PDF Resmi PLN</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportCSV?.();
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-sky-50 flex items-center space-x-2 font-bold text-slate-800 border-t border-slate-100"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                    <span>Ekspor CSV Riwayat</span>
                  </button>
                </div>
              )}
            </div>

            {/* MQTT Server Status Badge */}
            <div
              className={`hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                mqttConnected
                  ? "bg-emerald-500/20 border-emerald-300 text-emerald-200 shadow-sm"
                  : "bg-amber-500/20 border-amber-300 text-amber-200"
              }`}
            >
              <Server className={`h-3.5 w-3.5 ${mqttConnected ? "animate-pulse" : ""}`} />
              <span>{mqttConnected ? "MQTT ONLINE" : "CONNECTING..."}</span>
            </div>

            {/* Live Stream Toggle */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                isLive
                  ? "bg-yellow-400 border-yellow-300 text-slate-950 hover:bg-yellow-300 shadow-sm"
                  : "bg-amber-500/20 border-amber-300 text-amber-200 hover:bg-amber-500/30"
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${isLive ? "animate-pulse text-red-600" : ""}`} />
              <span>{isLive ? "LIVE" : "PAUSED"}</span>
            </button>

            {/* Google Drive OAuth Button */}
            {gdriveConnected ? (
              <div className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-300 text-emerald-200 text-xs font-bold shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>GDRIVE OK</span>
              </div>
            ) : (
              <a
                href="http://localhost:5000/api/auth/google/login"
                target="_blank"
                rel="noreferrer"
                className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-sky-300/50 text-sky-100 text-xs font-bold shadow-sm transition-all"
              >
                <Globe className="h-3.5 w-3.5 text-sky-300" />
                <span>Backup GDrive</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Secondary Bar: Gardu Selector & Horizontally Scrollable Metadata Pill Bar */}
      <div className="bg-sky-50 border-b border-sky-200 px-3 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between text-xs text-slate-800 gap-2.5">
          
          {/* Gardu Dropdown Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            <span className="font-bold text-sky-950 uppercase tracking-wider text-[11px]">Gardu:</span>
            <div className="relative inline-block w-full sm:w-auto">
              <select
                value={selectedGardu.id}
                onChange={(e) => {
                  const g = garduList.find((item) => item.id === e.target.value);
                  if (g) setSelectedGardu(g);
                }}
                className="appearance-none w-full sm:w-auto bg-white border border-sky-300 text-sky-950 text-xs font-bold rounded-xl pl-3 pr-8 py-1.5 focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none cursor-pointer hover:bg-sky-100/50 transition-colors shadow-sm"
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

          {/* Horizontally Scrollable Pills for Mobile (Ensures zero vertical bloat) */}
          <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5 text-[11px] font-semibold flex-nowrap">
            
            {/* ULP & Lokasi Pill */}
            <span className="shrink-0 flex items-center space-x-1.5 bg-white border border-sky-200 px-2.5 py-1 rounded-lg text-slate-700 shadow-sm">
              <MapPin className="h-3 w-3 text-sky-600 shrink-0" />
              <span>ULP: <strong className="text-slate-900">{selectedGardu.ulp}</strong></span>
            </span>

            {/* Feeder & CT Ratio Pill */}
            <span className="shrink-0 flex items-center space-x-1.5 bg-white border border-sky-200 px-2.5 py-1 rounded-lg text-slate-700 shadow-sm">
              <Sliders className="h-3 w-3 text-red-600 shrink-0" />
              <span>CT: <strong className="text-slate-900">{selectedGardu.ctRatio}</strong></span>
            </span>

            {/* SIM IoT Quota Pill */}
            <span className="shrink-0 flex items-center space-x-1.5 bg-yellow-50 border border-yellow-300 px-2.5 py-1 rounded-lg text-amber-950 font-bold shadow-sm">
              <Wifi className="h-3 w-3 text-amber-600 shrink-0" />
              <span>SIM 4G: <strong>1.62 GB (81%)</strong></span>
            </span>

            {/* 4G Signal Quality Pill */}
            <span className="shrink-0 flex items-center space-x-1.5 bg-emerald-50 border border-emerald-300 px-2.5 py-1 rounded-lg text-emerald-900 font-bold shadow-sm">
              <Signal className="h-3 w-3 text-emerald-600 shrink-0" />
              <span>CSQ 31 (-51 dBm)</span>
            </span>

            {/* Clock / RTC Pill */}
            <span className="shrink-0 flex items-center space-x-1.5 bg-sky-100/70 border border-sky-200 px-2.5 py-1 rounded-lg text-sky-950 font-mono font-bold shadow-sm">
              <Clock className="h-3 w-3 text-sky-600 shrink-0" />
              <span>{lastUpdated} WIB</span>
            </span>

          </div>

        </div>
      </div>
    </>
  );
}

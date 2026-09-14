"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  ChevronDown,
  CloudCheck,
  Radio,
  Clock,
  Bell,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useTelemetry } from "@/context/TelemetryContext";

interface TopNavbarProps {
  setMobileOpen: (open: boolean) => void;
}

const ROUTE_NAMES: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Overview Monitoring Gardu",
    subtitle: "Telemetri 3-Fasa Realtime & Kondisi Suhu Trafo",
  },
  "/kalkulasi": {
    title: "Kalkulasi Ketidakseimbangan & Aging",
    subtitle: "Standar NEMA Unbalance & IEEE C57.91 Thermal Degradation",
  },
  "/peta-gis": {
    title: "Peta Sebaran Gardu Distribusi",
    subtitle: "GIS Wilayah Kerja PLN UP3 Mojokerto & Rute Yantek",
  },
  "/laporan": {
    title: "Pusat Laporan & Logbook Shift",
    subtitle: "Buku Jurnal Operator, Analisis WBP/LWBP & Ekspor Resmi",
  },
  "/alert": {
    title: "K3 Incident Center & Logbook",
    subtitle: "Audit Riwayat Alarm Gangguan & Generator Berita Acara",
  },
  "/hardware": {
    title: "Diagnostik Hardware & IoT Node",
    subtitle: "Indosat Cisco Jasper M2M, Modbus RS-485 & Bus Sensor",
  },
};

export const TopNavbar: React.FC<TopNavbarProps> = ({ setMobileOpen }) => {
  const pathname = usePathname();
  const {
    selectedGardu,
    setSelectedGardu,
    garduList,
    isLive,
    setIsLive,
    lastUpdated,
    gdriveConnected,
    alerts,
  } = useTelemetry();

  const [isGarduDropdownOpen, setIsGarduDropdownOpen] = useState(false);

  const routeInfo = ROUTE_NAMES[pathname] || {
    title: "GAPIN SCADA",
    subtitle: "Sistem Monitoring Gardu Pintar",
  };

  const unresolvedAlertCount = alerts.filter((a) => a.status === "unresolved").length;

  return (
    <header className="h-16 shrink-0 bg-slate-950/80 border-b border-slate-800/80 backdrop-blur-xl px-4 md:px-6 flex items-center justify-between z-20">
      {/* Left: Mobile Hamburger & Page Title */}
      <div className="flex items-center gap-3 md:gap-4 min-w-0">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          title="Buka Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm md:text-base font-bold text-slate-100 truncate">
            {routeInfo.title}
          </h1>
          <p className="text-[11px] text-slate-400 truncate hidden sm:block">
            {routeInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Controls & Badges */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Gardu Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsGarduDropdownOpen(!isGarduDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/60 hover:border-cyan-500/40 text-xs font-medium text-slate-200 transition-colors shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span className="max-w-[100px] sm:max-w-[140px] truncate font-semibold">
              {selectedGardu.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isGarduDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 p-1.5 space-y-1 max-h-72 overflow-y-auto">
              <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Pilih Gardu Distribusi
              </div>
              {garduList.map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedGardu(g);
                    setIsGarduDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs transition-colors ${
                    selectedGardu.id === g.id
                      ? "bg-cyan-500/15 text-cyan-300 font-semibold border border-cyan-500/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <div className="truncate font-medium">{g.name}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                    {g.ulp} • CT {g.ctRatio}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live / Sim Toggle */}
        <button
          onClick={() => setIsLive(!isLive)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            isLive
              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
              : "bg-amber-500/15 text-amber-300 border-amber-500/30 hover:bg-amber-500/25"
          }`}
          title={isLive ? "Data mengalir langsung dari Cloud" : "Mode Simulasi Aktif"}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isLive ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
            }`}
          ></span>
          <span className="hidden sm:inline">{isLive ? "Live Stream" : "Simulasi"}</span>
        </button>

        {/* GDrive Status Badge */}
        {gdriveConnected && (
          <div
            className="hidden md:flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-medium"
            title="Google Drive Terhubung untuk Arsip Otomatis"
          >
            <CloudCheck className="w-3.5 h-3.5" />
            <span>GDrive</span>
          </div>
        )}

        {/* Quick Link to Alert Center */}
        <Link
          href="/alert"
          className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors"
          title="Buka K3 Alert Center"
        >
          <Bell className="w-4 h-4" />
          {unresolvedAlertCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-slate-950 animate-ping"></span>
          )}
        </Link>
      </div>
    </header>
  );
};

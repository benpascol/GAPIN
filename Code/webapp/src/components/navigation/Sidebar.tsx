"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Cpu,
  MapPin,
  FileText,
  ShieldAlert,
  Radio,
  X,
  Activity,
  Wifi,
  Zap,
} from "lucide-react";
import { useTelemetry } from "@/context/TelemetryContext";

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const NAV_ITEMS = [
  {
    name: "Overview",
    href: "/",
    icon: LayoutDashboard,
    badge: "Live",
  },
  {
    name: "Kalkulasi & Aging",
    href: "/kalkulasi",
    icon: Cpu,
    badge: "IEEE",
  },
  {
    name: "Peta GIS Gardu",
    href: "/peta-gis",
    icon: MapPin,
    badge: "Map",
  },
  {
    name: "Laporan Shift",
    href: "/laporan",
    icon: FileText,
    badge: "PDF/CSV",
  },
  {
    name: "K3 Alert Center",
    href: "/alert",
    icon: ShieldAlert,
    badge: "K3L",
  },
  {
    name: "Diagnostik Hardware",
    href: "/hardware",
    icon: Radio,
    badge: "M2M",
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const pathname = usePathname();
  const { mqttConnected, alerts, selectedGardu } = useTelemetry();

  const unresolvedAlertCount = alerts.filter((a) => a.status === "unresolved").length;

  const renderNavContent = () => (
    <div className="flex flex-col h-full justify-between">
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between px-4 py-5 border-b border-slate-800/80">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-200">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-300">
                  GAPIN
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  PLN UP3
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium truncate max-w-[140px]">
                Gardu Pintar IoT SCADA
              </p>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
            title="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Gardu Quick Info */}
        <div className="mx-3 my-3 p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 text-xs">
          <div className="text-slate-400 text-[10px] uppercase font-semibold tracking-wider">
            Gardu Aktif
          </div>
          <div className="font-bold text-slate-200 mt-0.5 truncate flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {selectedGardu.name}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
            {selectedGardu.ulp} • {selectedGardu.feeder}
          </div>
        </div>

        {/* Nav Links */}
        <nav className="mt-2 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isAlertNav = item.href === "/alert";

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-cyan-500/15 text-cyan-300 border-l-4 border-cyan-500 shadow-sm font-semibold"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  <span>{item.name}</span>
                </div>

                {isAlertNav && unresolvedAlertCount > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                    {unresolvedAlertCount}
                  </span>
                ) : (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                      isActive
                        ? "bg-cyan-500/20 text-cyan-300"
                        : "bg-slate-800/80 text-slate-500"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Status Panel */}
      <div className="p-3 border-t border-slate-800/80 space-y-3">
        {/* MQTT Link Indicator */}
        <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Wifi
              className={`w-3.5 h-3.5 ${
                mqttConnected ? "text-emerald-400" : "text-amber-400 animate-pulse"
              }`}
            />
            <span className="text-[11px] font-medium text-slate-300">
              EMQX Cloud Broker
            </span>
          </div>
          <span
            className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
              mqttConnected
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
            }`}
          >
            {mqttConnected ? "Connected" : "Reconnecting"}
          </span>
        </div>

        {/* Cisco Jasper Indosat M2M Quota */}
        <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3 h-3 text-cyan-400" />
              M2M SIM Indosat
            </span>
            <span className="font-semibold text-slate-200">1.84 / 2.0 GB</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full w-[92%]"></div>
          </div>
        </div>

        <div className="text-[10px] text-slate-500 text-center font-mono">
          GAPIN v2.4 • PLN UP3 Mojokerto
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fixed Left) */}
      <aside className="hidden lg:flex w-64 flex-col bg-slate-950/90 border-r border-slate-800/80 backdrop-blur-xl h-screen sticky top-0 shrink-0 z-30">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer (Slide-Over) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-950 border-r border-slate-800 shadow-2xl z-50">
            {renderNavContent()}
          </div>
        </div>
      )}
    </>
  );
};

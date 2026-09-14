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
        <div className="flex items-center justify-between px-4 py-4 border-b border-sky-100">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-yellow-400 border border-yellow-300 flex items-center justify-center shadow-md shadow-yellow-500/20 group-hover:scale-105 transition-transform duration-200 relative overflow-hidden">
              <Zap className="w-6 h-6 text-red-600 fill-red-600 drop-shadow-xs" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl tracking-wider text-[#004f87]">
                  GAPIN
                </span>
                <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-yellow-400 text-slate-950 shadow-xs">
                  PLN UP3
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium truncate max-w-[140px]">
                Gardu Pintar IoT SCADA
              </p>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 hover:bg-sky-100 rounded-lg transition-colors"
            title="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Gardu Quick Info */}
        <div className="mx-3 my-3 p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs">
          <div className="text-sky-800 text-[10px] uppercase font-bold tracking-wider">
            Gardu Aktif
          </div>
          <div className="font-bold text-slate-900 mt-0.5 truncate flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            {selectedGardu.name}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5 truncate">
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
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#004f87] to-[#0070b8] text-white shadow-md shadow-sky-900/15 font-semibold"
                    : "text-slate-600 hover:text-[#004f87] hover:bg-sky-50/80 font-medium"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? "text-yellow-400" : "text-slate-500 group-hover:text-[#004f87]"
                    }`}
                  />
                  <span>{item.name}</span>
                </div>

                {isAlertNav && unresolvedAlertCount > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white shadow-xs animate-pulse">
                    {unresolvedAlertCount}
                  </span>
                ) : (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      isActive
                        ? "bg-yellow-400 text-slate-950 shadow-xs"
                        : "bg-slate-100 text-slate-500"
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
      <div className="p-3 border-t border-sky-100 bg-sky-50/50 space-y-2.5">
        {/* MQTT Link Indicator */}
        <div className="p-2 rounded-xl bg-white border border-sky-200 flex items-center justify-between text-xs shadow-xs">
          <div className="flex items-center gap-2">
            <Wifi
              className={`w-3.5 h-3.5 ${
                mqttConnected ? "text-emerald-600" : "text-amber-500 animate-pulse"
              }`}
            />
            <span className="text-[11px] font-semibold text-slate-700">
              EMQX Cloud Broker
            </span>
          </div>
          <span
            className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
              mqttConnected
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            {mqttConnected ? "Connected" : "Connecting"}
          </span>
        </div>

        {/* Telkomsel SIMPATI Quota */}
        <div className="p-2 rounded-xl bg-white border border-sky-200 text-xs shadow-xs">
          <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Radio className="w-3 h-3 text-red-600" />
              Telkomsel SIMPATI
            </span>
            <span className="font-bold text-slate-800">1.84 / 2.0 GB</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-500 to-amber-500 rounded-full w-[92%]"></div>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 text-center font-mono">
          GAPIN v2.4 • PLN UP3 Mojokerto
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fixed Left) */}
      <aside className="hidden lg:flex w-64 flex-col bg-white/95 border-r border-sky-200/80 backdrop-blur-xl h-screen sticky top-0 shrink-0 z-30 shadow-xs">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer (Slide-Over) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-sky-200 shadow-2xl z-50">
            {renderNavContent()}
          </div>
        </div>
      )}
    </>
  );

};

"use client";

import React, { useState } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import PhaseCards from "@/components/PhaseCards";
import ThermalCards from "@/components/ThermalCards";
import TelemetryCharts from "@/components/TelemetryCharts";
import LineageTab from "@/components/LineageTab";
import Link from "next/link";
import {
  Activity,
  GitBranch,
  Cpu,
  MapPin,
  FileText,
  ShieldAlert,
  Radio,
  ArrowUpRight,
  Zap,
} from "lucide-react";

export default function Home() {
  const { selectedGardu, currentData, chartData, lastUpdated, isLive } = useTelemetry();
  const [activeSubTab, setActiveSubTab] = useState<"charts" | "lineage">("charts");

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Overview KPI Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4" />
            Monitoring Realtime Gardu Distribusi
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2.5">
            <span>{selectedGardu.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">
              ONLINE
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {selectedGardu.ulp} • {selectedGardu.feeder} • CT Ratio: {selectedGardu.ctRatio}
          </p>
        </div>

        {/* Quick Route Shortcuts */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/kalkulasi"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs font-semibold border border-slate-800 transition-colors"
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Kalkulasi</span>
            <ArrowUpRight className="w-3 h-3 text-slate-500" />
          </Link>

          <Link
            href="/peta-gis"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs font-semibold border border-slate-800 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>Peta GIS</span>
            <ArrowUpRight className="w-3 h-3 text-slate-500" />
          </Link>

          <Link
            href="/laporan"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs font-semibold border border-slate-800 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>Laporan</span>
            <ArrowUpRight className="w-3 h-3 text-slate-500" />
          </Link>
        </div>
      </div>

      {/* 1. Thermal Casing & Bushing Cards */}
      <ThermalCards currentSnapshot={currentData} />

      {/* 2. Three-Phase Electrical Metrics (R, S, T) */}
      <PhaseCards currentSnapshot={currentData} />

      {/* 3. Operational Telemetry & Single-Line Lineage Navigation */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSubTab("charts")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeSubTab === "charts"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Grafik Tren Telemetri Realtime</span>
            </button>

            <button
              onClick={() => setActiveSubTab("lineage")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeSubTab === "lineage"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <GitBranch className="w-4 h-4" />
              <span>Hierarki Single Line & Data Lineage PLN</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-500 hidden sm:block font-mono">
            Sinkronisasi terakhir: {lastUpdated}
          </div>
        </div>

        {/* Dynamic Sub-Tab View */}
        {activeSubTab === "charts" ? (
          <TelemetryCharts
            chartData={chartData}
            selectedGardu={selectedGardu}
          />
        ) : (
          <LineageTab selectedGardu={selectedGardu} />
        )}
      </div>
    </div>
  );
}

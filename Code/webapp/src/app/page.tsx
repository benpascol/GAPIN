"use client";

import React, { useState } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import OverviewGridCards from "@/components/OverviewGridCards";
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
  const { selectedGardu, currentData, chartData, lastUpdated, isLive, isNodeOnline } = useTelemetry();
  const [activeSubTab, setActiveSubTab] = useState<"charts" | "lineage">("charts");

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Overview KPI Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#003865] via-[#004f87] to-[#0070b8] text-white shadow-md border-b-2 border-sky-400">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            Monitoring Realtime Gardu Distribusi
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2.5">
            <span>{selectedGardu.name}</span>
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono font-bold transition-all ${
              isNodeOnline
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-300 shadow-xs"
                : "bg-rose-500/30 text-rose-200 border-rose-400/80"
            }`}>
              {isNodeOnline ? "ONLINE" : "OFFLINE"}
            </span>
          </h2>
          <p className="text-xs text-sky-100 mt-0.5">
            {selectedGardu.ulp} • {selectedGardu.feeder} • CT Ratio: {selectedGardu.ctRatio}
          </p>
        </div>

        {/* Quick Route Shortcuts */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/kalkulasi"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#004f87] hover:bg-sky-50 text-xs font-bold border border-sky-200 shadow-sm transition-all"
          >
            <Cpu className="w-3.5 h-3.5 text-[#004f87]" />
            <span>Kalkulasi</span>
            <ArrowUpRight className="w-3 h-3 text-sky-500" />
          </Link>

          <Link
            href="/peta-gis"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#004f87] hover:bg-sky-50 text-xs font-bold border border-sky-200 shadow-sm transition-all"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>Peta GIS</span>
            <ArrowUpRight className="w-3 h-3 text-sky-500" />
          </Link>

          <Link
            href="/laporan"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#004f87] hover:bg-sky-50 text-xs font-bold border border-sky-200 shadow-sm transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-amber-600" />
            <span>Laporan</span>
            <ArrowUpRight className="w-3 h-3 text-sky-500" />
          </Link>
        </div>
      </div>

      {/* 4-Card 2x2 Grid (Desktop) / 1-Column (Mobile): Tegangan, Arus & Vektoral Netral, Suhu, Daya */}
      <OverviewGridCards currentSnapshot={currentData} garduInfo={selectedGardu} />

      {/* 3. Operational Telemetry & Single-Line Lineage Navigation */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-sky-200 pb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSubTab("charts")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === "charts"
                  ? "bg-[#004f87] text-white shadow-sm"
                  : "text-slate-600 hover:text-[#004f87] hover:bg-sky-100/60"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Grafik Tren Telemetri Realtime</span>
            </button>

            <button
              onClick={() => setActiveSubTab("lineage")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === "lineage"
                  ? "bg-[#004f87] text-white shadow-sm"
                  : "text-slate-600 hover:text-[#004f87] hover:bg-sky-100/60"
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

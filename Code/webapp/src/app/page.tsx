"use client";
import React, { useState, useEffect } from "react";
import { GARDU_LIST, generateTimeSeriesData } from "@/lib/mockData";
import HeaderPanel, { Gardu } from "@/components/HeaderPanel";
import PhaseCards from "@/components/PhaseCards";
import ThermalCards from "@/components/ThermalCards";
import TelemetryCharts from "@/components/TelemetryCharts";
import LineageTab from "@/components/LineageTab";
import MLTab from "@/components/MLTab";
import NodeTab from "@/components/NodeTab";

export default function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedGardu, setSelectedGardu] = useState<Gardu>(GARDU_LIST[0]);
  const [isLive, setIsLive] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    setChartData(generateTimeSeriesData());
    const now = new Date();
    setLastUpdated(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));

    if (!isLive) return;

    const interval = setInterval(() => {
      setChartData((prev) => {
        const newData = [...prev];
        const last = newData[newData.length - 1];
        newData.shift(); // Remove oldest

        // Generate new data point based on last one to make it look realistic
        const time = new Date();
        
        // Simulating realistic fluctuation
        const vR = +(last.vR + (Math.random() * 2 - 1)).toFixed(1);
        const iR = +(last.iR + (Math.random() * 4 - 2)).toFixed(1);
        const tR = +(last.tempCableR + (Math.random() * 1.5 - 0.75)).toFixed(1);

        newData.push({
          ...last,
          time: time.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
          vR,
          iR,
          tempCableR: tR,
          powerKW: +((vR * iR * 3 * 0.95) / 1000).toFixed(2),
        });
        return newData;
      });
      setLastUpdated(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 5000); // Update every 5 seconds for simulation

    return () => clearInterval(interval);
  }, [isLive, selectedGardu]);

  if (chartData.length === 0) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Loading Telemetry Data...</div>;

  const currentSnapshot = chartData[chartData.length - 1];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      <HeaderPanel
        selectedGardu={selectedGardu}
        garduList={GARDU_LIST}
        setSelectedGardu={setSelectedGardu}
        isLive={isLive}
        setIsLive={setIsLive}
        lastUpdated={lastUpdated}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === "overview" ? "border-cyan-400 text-cyan-400" : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
          >
            Real-Time Overview
          </button>
          <button
            onClick={() => setActiveTab("lineage")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === "lineage" ? "border-indigo-400 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
          >
            Data Lineage
          </button>
          <button
            onClick={() => setActiveTab("ml")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === "ml" ? "border-emerald-400 text-emerald-400" : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
          >
            AI & ML Insights
          </button>
          <button
            onClick={() => setActiveTab("node")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === "node" ? "border-amber-400 text-amber-400" : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
          >
            Telemetri Hardware Node
          </button>
        </div>

        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <PhaseCards currentSnapshot={currentSnapshot} />
              <ThermalCards currentSnapshot={currentSnapshot} />
            </div>
            <TelemetryCharts chartData={chartData} selectedGardu={selectedGardu} />
          </>
        )}

        {activeTab === "lineage" && <LineageTab selectedGardu={selectedGardu} />}
        {activeTab === "ml" && <MLTab selectedGardu={selectedGardu} />}
        {activeTab === "node" && <NodeTab selectedGardu={selectedGardu} currentSnapshot={currentSnapshot} />}
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-y-2">
        <div className="flex items-center space-x-4">
          <span>Proyek GAPIN © 2026 - PT PLN (Persero) UP3 Mojokerto</span>
          <span>•</span>
          <span>Sesuai Ontologi Pengukuran Gardu PLN v0.1</span>
        </div>
        <div className="flex items-center space-x-4 font-mono">
          <span>PostgreSQL Time-Series DB Connected</span>
          <span>•</span>
          <span className="text-emerald-400">System Healthy</span>
        </div>
      </footer>
    </div>
  );
}

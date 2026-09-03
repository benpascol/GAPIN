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
import { useMqttTelemetry } from "@/hooks/useMqttTelemetry";

export default function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedGardu, setSelectedGardu] = useState<Gardu>(GARDU_LIST[0]);
  const [isLive, setIsLive] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const { mqttConnected, latestMqttSnapshot } = useMqttTelemetry();

  useEffect(() => {
    setChartData(generateTimeSeriesData());
    const now = new Date();
    setLastUpdated(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  }, []);

  // Update chart data when fresh MQTT Cloud snapshot arrives
  useEffect(() => {
    if (!latestMqttSnapshot || !isLive) return;

    setChartData((prev) => {
      const newData = [...prev];
      if (newData.length > 30) newData.shift();
      newData.push(latestMqttSnapshot);
      return newData;
    });
    setLastUpdated(latestMqttSnapshot.time || new Date().toLocaleTimeString("id-ID"));
  }, [latestMqttSnapshot, isLive]);

  // Fallback simulation when MQTT stream is paused or disconnected
  useEffect(() => {
    if (!isLive || mqttConnected) return;

    const interval = setInterval(() => {
      setChartData((prev) => {
        if (prev.length === 0) return prev;
        const newData = [...prev];
        const last = newData[newData.length - 1];
        newData.shift();

        const time = new Date();
        const vR = +(last.vR + (Math.random() * 2 - 1)).toFixed(1);
        const iR = +(last.iR + (Math.random() * 4 - 2)).toFixed(1);
        const tR = +(last.tempCableR + (Math.random() * 1.5 - 0.75)).toFixed(1);

        newData.push({
          ...last,
          time: time.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          vR,
          iR,
          tempCableR: tR,
          powerKW: +((vR * iR * 3 * 0.95) / 1000).toFixed(2),
        });
        return newData;
      });
      setLastUpdated(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 5000);

    return () => clearInterval(interval);
  }, [isLive, mqttConnected]);

  if (chartData.length === 0) return <div className="min-h-screen bg-[#fff5f8] flex items-center justify-center text-pink-700 font-mono font-bold">Loading Telemetry Data...</div>;

  const currentSnapshot = chartData[chartData.length - 1];

  return (
    <div className="min-h-screen text-purple-950 font-sans selection:bg-pink-300/40 selection:text-pink-900 relative overflow-hidden">
      
      {/* Soft Ambient Radial Pastel Pink Glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(244,114,182,0.15),rgba(255,255,255,0))] pointer-events-none z-0" />

      <div className="relative z-10">
        <HeaderPanel
          selectedGardu={selectedGardu}
          garduList={GARDU_LIST}
          setSelectedGardu={setSelectedGardu}
          isLive={isLive}
          setIsLive={setIsLive}
          lastUpdated={lastUpdated}
          mqttConnected={mqttConnected}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          
          {/* Bright Soft Pastel Tab Navigation */}
          <div className="flex border-b border-purple-200/80 space-x-1">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "overview" 
                  ? "border-pink-500 text-pink-700 pastel-glow-text bg-pink-100/80 rounded-t-xl shadow-sm" 
                  : "border-transparent text-purple-900/70 hover:text-purple-950 hover:border-pink-300"
              }`}
            >
              Real-Time Overview
            </button>
            <button
              onClick={() => setActiveTab("lineage")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "lineage" 
                  ? "border-purple-500 text-purple-800 pastel-glow-text bg-purple-100/80 rounded-t-xl shadow-sm" 
                  : "border-transparent text-purple-900/70 hover:text-purple-950 hover:border-purple-300"
              }`}
            >
              Data Lineage
            </button>
            <button
              onClick={() => setActiveTab("ml")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "ml" 
                  ? "border-emerald-500 text-emerald-800 pastel-glow-text bg-emerald-100/80 rounded-t-xl shadow-sm" 
                  : "border-transparent text-purple-900/70 hover:text-purple-950 hover:border-emerald-300"
              }`}
            >
              AI & ML Insights
            </button>
            <button
              onClick={() => setActiveTab("node")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "node" 
                  ? "border-amber-500 text-amber-800 pastel-glow-text bg-amber-100/80 rounded-t-xl shadow-sm" 
                  : "border-transparent text-purple-900/70 hover:text-purple-950 hover:border-amber-300"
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

        <footer className="border-t border-purple-200/80 bg-white/70 backdrop-blur-md py-4 px-4 sm:px-6 lg:px-8 text-xs text-purple-900/80 flex flex-wrap items-center justify-between gap-y-2">
          <div className="flex items-center space-x-4">
            <span className="font-bold text-purple-950">Proyek GAPIN © 2026 - PT PLN (Persero) UP3 Mojokerto</span>
            <span>•</span>
            <span>Monitoring Gardu Distribusi PLN</span>
          </div>
          <div className="flex items-center space-x-4 font-mono font-semibold">
            <span>Server: EMQX Cloud Broker (wss://broker.emqx.io:8084/mqtt)</span>
            <span>•</span>
            <span className={mqttConnected ? "text-emerald-700 font-extrabold" : "text-amber-700"}>
              {mqttConnected ? "MQTT Cloud Connected ✅" : "Connecting..."}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

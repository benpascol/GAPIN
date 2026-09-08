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
  const [gdriveConnected, setGdriveConnected] = useState<boolean>(false);

  const { mqttConnected, latestMqttSnapshot } = useMqttTelemetry();

  useEffect(() => {
    setChartData(generateTimeSeriesData());
    const now = new Date();
    setLastUpdated(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));

    // Fetch Google Drive OAuth status from backend
    fetch("http://localhost:5000/api/auth/google/status")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.isAuthenticated) {
          setGdriveConnected(true);
        }
      })
      .catch(() => {});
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

  if (chartData.length === 0) return <div className="min-h-screen bg-[#f0f7ff] flex items-center justify-center text-sky-900 font-mono font-bold">Loading Telemetry Data...</div>;

  const currentSnapshot = chartData[chartData.length - 1];

  return (
    <div className="min-h-screen text-slate-900 font-sans selection:bg-sky-200 selection:text-sky-900 relative overflow-hidden">
      
      {/* Soft Ambient Radial PLN Blue Glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(2,132,199,0.1),rgba(255,255,255,0))] pointer-events-none z-0" />

      <div className="relative z-10">
        <HeaderPanel
          selectedGardu={selectedGardu}
          garduList={GARDU_LIST}
          setSelectedGardu={setSelectedGardu}
          isLive={isLive}
          setIsLive={setIsLive}
          lastUpdated={lastUpdated}
          mqttConnected={mqttConnected}
          gdriveConnected={gdriveConnected}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          
          {/* Official PLN Corporate Theme Tab Navigation */}
          <div className="flex border-b border-sky-200 space-x-1">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "overview" 
                  ? "border-sky-600 text-sky-900 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-sky-200" 
                  : "border-transparent text-slate-600 hover:text-sky-900 hover:border-sky-300"
              }`}
            >
              Real-Time Overview
            </button>
            <button
              onClick={() => setActiveTab("lineage")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "lineage" 
                  ? "border-sky-600 text-sky-900 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-sky-200" 
                  : "border-transparent text-slate-600 hover:text-sky-900 hover:border-sky-300"
              }`}
            >
              Data Lineage
            </button>
            <button
              onClick={() => setActiveTab("ml")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "ml" 
                  ? "border-amber-500 text-amber-900 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-amber-200" 
                  : "border-transparent text-slate-600 hover:text-sky-900 hover:border-amber-300"
              }`}
            >
              AI & ML Insights
            </button>
            <button
              onClick={() => setActiveTab("node")}
              className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-300 ${
                activeTab === "node" 
                  ? "border-red-600 text-red-900 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-red-200" 
                  : "border-transparent text-slate-600 hover:text-sky-900 hover:border-red-300"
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

        <footer className="border-t border-sky-200 bg-white/90 backdrop-blur-md py-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-y-2">
          <div className="flex items-center space-x-4">
            <span className="font-bold text-sky-950">Proyek GAPIN © 2026 - PT PLN (Persero) UP3 Mojokerto</span>
            <span>•</span>
            <span>Sistem Monitoring Gardu Distribusi Berbasis IoT</span>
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

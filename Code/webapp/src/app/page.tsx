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
import AlertCenterDrawer from "@/components/AlertCenterDrawer";
import GarduMapModal from "@/components/GarduMapModal";
import { exportDailyShiftReportPDF, exportTelemetryCSV } from "@/lib/reportGenerator";
import { useMqttTelemetry } from "@/hooks/useMqttTelemetry";
import { Activity, GitBranch, Calculator, Cpu } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedGardu, setSelectedGardu] = useState<Gardu>(GARDU_LIST[0]);
  const [isLive, setIsLive] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [gdriveConnected, setGdriveConnected] = useState<boolean>(false);

  // Modals & Drawers
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);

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

  if (chartData.length === 0) {
    return (
      <div className="min-h-screen bg-[#f0f7ff] flex items-center justify-center text-sky-900 font-mono font-bold">
        Memuat Data Telemetri GAPIN...
      </div>
    );
  }

  const currentSnapshot = chartData[chartData.length - 1];

  // Dynamic alert counters
  let criticalCount = 0;
  let warningCount = 0;
  if (currentSnapshot) {
    const maxT = Math.max(currentSnapshot.tempCableR, currentSnapshot.tempCableS, currentSnapshot.tempCableT);
    if (maxT > 60 || currentSnapshot.vR < 198 || currentSnapshot.vS < 198 || currentSnapshot.vT < 198) {
      criticalCount++;
    } else if (maxT > 50 || currentSnapshot.vR > 242 || currentSnapshot.vS > 242 || currentSnapshot.vT > 242) {
      warningCount++;
    }
    if (currentSnapshot.unbalancePct > 3.0) {
      warningCount++;
    }
  }

  return (
    <div className="min-h-screen text-slate-900 font-sans selection:bg-sky-200 selection:text-sky-900 relative overflow-hidden bg-[#f4f9ff]">
      
      {/* Soft Ambient Radial PLN Blue Glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(2,132,199,0.12),rgba(255,255,255,0))] pointer-events-none z-0" />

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
          onOpenAlerts={() => setIsAlertsOpen(true)}
          onOpenMap={() => setIsMapOpen(true)}
          onExportPDF={() => exportDailyShiftReportPDF(selectedGardu, currentSnapshot, chartData)}
          onExportCSV={() => exportTelemetryCSV(selectedGardu, chartData)}
          alertCount={{ critical: criticalCount, warning: warningCount }}
        />

        <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
          
          {/* Official PLN Corporate Theme Tab Navigation (Horizontal swipe on mobile) */}
          <div className="flex border-b border-sky-200 space-x-1.5 overflow-x-auto no-scrollbar flex-nowrap pb-px">
            <button
              onClick={() => setActiveTab("overview")}
              className={`shrink-0 flex items-center space-x-2 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold border-b-2 transition-all duration-200 ${
                activeTab === "overview" 
                  ? "border-sky-600 text-sky-950 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-sky-200" 
                  : "border-transparent text-slate-600 hover:text-sky-900 hover:border-sky-300"
              }`}
            >
              <Activity className="h-4 w-4 text-sky-600" />
              <span>Real-Time Overview</span>
            </button>

            <button
              onClick={() => setActiveTab("ml")}
              className={`shrink-0 flex items-center space-x-2 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold border-b-2 transition-all duration-200 ${
                activeTab === "ml" 
                  ? "border-amber-500 text-amber-950 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-amber-200" 
                  : "border-transparent text-slate-600 hover:text-amber-900 hover:border-amber-300"
              }`}
            >
              <Calculator className="h-4 w-4 text-amber-600" />
              <span>Kalkulasi & Rumus Teknik</span>
            </button>

            <button
              onClick={() => setActiveTab("lineage")}
              className={`shrink-0 flex items-center space-x-2 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold border-b-2 transition-all duration-200 ${
                activeTab === "lineage" 
                  ? "border-sky-600 text-sky-950 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-sky-200" 
                  : "border-transparent text-slate-600 hover:text-sky-900 hover:border-sky-300"
              }`}
            >
              <GitBranch className="h-4 w-4 text-sky-600" />
              <span>Data Lineage</span>
            </button>

            <button
              onClick={() => setActiveTab("node")}
              className={`shrink-0 flex items-center space-x-2 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold border-b-2 transition-all duration-200 ${
                activeTab === "node" 
                  ? "border-red-600 text-red-950 pln-glow-text bg-white rounded-t-xl shadow-sm border-t border-x border-red-200" 
                  : "border-transparent text-slate-600 hover:text-red-900 hover:border-red-300"
              }`}
            >
              <Cpu className="h-4 w-4 text-red-600" />
              <span>Telemetri Hardware Node</span>
            </button>
          </div>

          {/* Tab 1: Real-Time Overview (Balanced 5-card grid) */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Responsive 5-card grid: 1 col mobile, 2 cols tablet, 3 cols laptop, 5 cols desktop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
                <PhaseCards currentSnapshot={currentSnapshot} />
                <ThermalCards currentSnapshot={currentSnapshot} />
              </div>
              <TelemetryCharts chartData={chartData} selectedGardu={selectedGardu} />
            </div>
          )}

          {/* Tab 2: Kalkulasi & Rumus Teknik (NEMA MG-1 & IEEE C57.91) */}
          {activeTab === "ml" && (
            <MLTab selectedGardu={selectedGardu} currentSnapshot={currentSnapshot} />
          )}

          {/* Tab 3: Data Lineage & Pipeline Architecture */}
          {activeTab === "lineage" && (
            <LineageTab selectedGardu={selectedGardu} />
          )}

          {/* Tab 4: Hardware Node Diagnostics */}
          {activeTab === "node" && (
            <NodeTab selectedGardu={selectedGardu} currentSnapshot={currentSnapshot} />
          )}
        </main>

        <footer className="border-t border-sky-200 bg-white/95 backdrop-blur-md py-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-y-2">
          <div className="flex items-center space-x-3">
            <span className="font-bold text-sky-950">Proyek GAPIN © 2026 - PT PLN (Persero) UP3 Mojokerto</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Sistem Monitoring Gardu Distribusi Berbasis IoT 4G LTE</span>
          </div>
          <div className="flex items-center space-x-3 font-mono font-semibold">
            <span>EMQX Cloud Broker</span>
            <span>•</span>
            <span className={mqttConnected ? "text-emerald-700 font-extrabold" : "text-amber-700"}>
              {mqttConnected ? "MQTT Online 🌐" : "Connecting..."}
            </span>
          </div>
        </footer>
      </div>

      {/* Slide-over Alert & K3 Center Drawer */}
      <AlertCenterDrawer
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        currentSnapshot={currentSnapshot}
        selectedGardu={selectedGardu}
      />

      {/* Interactive GIS Map Modal */}
      <GarduMapModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        selectedGardu={selectedGardu}
        currentSnapshot={currentSnapshot}
      />

    </div>
  );
}

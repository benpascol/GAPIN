import React from "react";
import { GitBranch, Database, ShieldAlert, Wifi, Server, CheckCircle2 } from "lucide-react";

interface LineageTabProps {
  selectedGardu: any;
}

export default function LineageTab({ selectedGardu }: LineageTabProps) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <GitBranch className="h-48 w-48 text-slate-100" />
      </div>

      <div className="relative z-10">
        <h3 className="font-bold text-slate-100 text-lg mb-6 flex items-center space-x-2">
          <GitBranch className="h-5 w-5 text-indigo-400" />
          <span>Data Lineage & Ontologi Sistem</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Node 1: Sensor & Edge */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 relative">
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-slate-700"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-indigo-500"></div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-3">
              <Wifi className="h-5 w-5 text-indigo-400" />
            </div>
            <h4 className="font-bold text-slate-200 text-sm mb-1">1. Edge Node (Gardu)</h4>
            <p className="text-xs text-slate-400">ESP32 + Modbus membaca meter MAX485 & Suhu (DS18B20). Transmisi MQTT (4G LTE).</p>
            <div className="mt-3 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-500">
              Source: {selectedGardu.id}
            </div>
          </div>

          {/* Node 2: Message Broker */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 relative">
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-slate-700"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-500"></div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-cyan-500/10 flex items-center justify-center mb-3">
              <Server className="h-5 w-5 text-cyan-400" />
            </div>
            <h4 className="font-bold text-slate-200 text-sm mb-1">2. EMQX MQTT Broker</h4>
            <p className="text-xs text-slate-400">Pusat penerima pesan telemetri (Pub/Sub) dengan otentikasi TLS/SSL.</p>
            <div className="mt-3 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-500">
              Topic: pln/up3/mjk/telemetry
            </div>
          </div>

          {/* Node 3: Processing & DB */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 relative">
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-slate-700"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-500"></div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-3">
              <Database className="h-5 w-5 text-emerald-400" />
            </div>
            <h4 className="font-bold text-slate-200 text-sm mb-1">3. Backend & TimescaleDB</h4>
            <p className="text-xs text-slate-400">Node.js backend mem-parsing payload, menyimpan ke database deret waktu relasional.</p>
            <div className="mt-3 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-500">
              Format: JSON Payload
            </div>
          </div>

          {/* Node 4: Web UI & AI */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center mb-3">
              <ShieldAlert className="h-5 w-5 text-amber-400" />
            </div>
            <h4 className="font-bold text-slate-200 text-sm mb-1">4. GAPIN UI & ML Model</h4>
            <p className="text-xs text-slate-400">Next.js Webapp (Realtime Dashboard) & Prophet/Isolation Forest (Anomaly Detection).</p>
            <div className="mt-3 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-500">
              Client: Browser / WebSocket
            </div>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <h4 className="font-bold text-slate-200 text-sm mb-3">Ontologi & Format Payload Standar (Contoh JSON)</h4>
          <div className="bg-[#0d1117] p-4 rounded-lg font-mono text-[11px] text-slate-300 overflow-x-auto border border-slate-800">
            <pre>
{`{
  "gardu_id": "${selectedGardu.id}",
  "timestamp": "2026-08-15T10:30:00Z",
  "electrical": {
    "voltage": { "R": 228.5, "S": 227.1, "T": 229.0 },
    "current": { "R": 45.2, "S": 42.1, "T": 46.5 },
    "power_factor": 0.96,
    "frequency": 50.01,
    "unbalance_pct": 3.8
  },
  "thermal": {
    "cable_R": 42.1,
    "cable_S": 41.5,
    "cable_T": 43.8,
    "ambient_room": 32.5
  },
  "device": {
    "battery_v": 12.4,
    "signal_dbm": -73,
    "uptime_s": 86400
  }
}`}
            </pre>
          </div>
          <div className="mt-3 flex items-center space-x-2 text-xs text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Format Payload Sesuai Standar IoT PLN UP3</span>
          </div>
        </div>
      </div>
    </div>
  );
}

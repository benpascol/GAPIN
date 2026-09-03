import React from "react";
import { GitBranch, Database, ShieldAlert, Wifi, Server, CheckCircle2 } from "lucide-react";

interface LineageTabProps {
  selectedGardu: any;
}

export default function LineageTab({ selectedGardu }: LineageTabProps) {
  return (
    <div className="glass-panel-pastel rounded-2xl p-6 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <GitBranch className="h-64 w-64 text-purple-400" />
      </div>

      <div className="relative z-10">
        <h3 className="font-extrabold text-purple-950 text-lg mb-6 flex items-center space-x-2">
          <GitBranch className="h-5 w-5 text-pink-600" />
          <span>Data Lineage & Ontologi Sistem</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Node 1: Sensor & Edge */}
          <div className="p-4.5 rounded-xl bg-purple-50/90 border border-purple-200 relative shadow-sm">
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-purple-300"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-pink-500 shadow-sm"></div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-pink-100 border border-pink-300 flex items-center justify-center mb-3">
              <Wifi className="h-5 w-5 text-pink-600" />
            </div>
            <h4 className="font-bold text-purple-950 text-sm mb-1">1. Edge Node (Gardu)</h4>
            <p className="text-xs text-purple-900/80 font-medium">ESP32 + Modbus membaca meter MAX485 & 3x Suhu IR (MLX90614). Transmisi MQTT (4G LTE).</p>
            <div className="mt-3 px-2 py-1 rounded bg-white border border-purple-200 text-[10px] font-mono font-bold text-pink-700">
              Source: {selectedGardu.id}
            </div>
          </div>

          {/* Node 2: Message Broker */}
          <div className="p-4.5 rounded-xl bg-purple-50/90 border border-purple-200 relative shadow-sm">
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-purple-300"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-pink-500 shadow-sm"></div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-100 border border-purple-300 flex items-center justify-center mb-3">
              <Server className="h-5 w-5 text-purple-600" />
            </div>
            <h4 className="font-bold text-purple-950 text-sm mb-1">2. EMQX Cloud MQTT Broker</h4>
            <p className="text-xs text-purple-900/80 font-medium">Pusat penerima pesan telemetri (Pub/Sub) WebSocket SSL (`wss://broker.emqx.io:8084`).</p>
            <div className="mt-3 px-2 py-1 rounded bg-white border border-purple-200 text-[10px] font-mono font-bold text-purple-700">
              Topic: gapin/gardu/G01/telemetry
            </div>
          </div>

          {/* Node 3: Processing & DB */}
          <div className="p-4.5 rounded-xl bg-purple-50/90 border border-purple-200 relative shadow-sm">
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-purple-300"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-pink-500 shadow-sm"></div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center mb-3">
              <Database className="h-5 w-5 text-emerald-600" />
            </div>
            <h4 className="font-bold text-purple-950 text-sm mb-1">3. Backend & TimescaleDB</h4>
            <p className="text-xs text-purple-900/80 font-medium">Node.js backend mem-parsing payload JSON short keys, menyimpan ke DB deret waktu.</p>
            <div className="mt-3 px-2 py-1 rounded bg-white border border-purple-200 text-[10px] font-mono font-bold text-emerald-700">
              Format: JSON Short Keys (~140B)
            </div>
          </div>

          {/* Node 4: Web UI & AI */}
          <div className="p-4.5 rounded-xl bg-purple-50/90 border border-purple-200 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center mb-3">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
            </div>
            <h4 className="font-bold text-purple-950 text-sm mb-1">4. GAPIN UI & ML Model</h4>
            <p className="text-xs text-purple-900/80 font-medium">Next.js Pastel Dashboard & Prophet/Isolation Forest (Anomaly Detection).</p>
            <div className="mt-3 px-2 py-1 rounded bg-white border border-purple-200 text-[10px] font-mono font-bold text-amber-700">
              Client: Browser / WebSocket
            </div>
          </div>
        </div>

        <div className="bg-white border border-purple-200 rounded-xl p-4.5 shadow-inner">
          <h4 className="font-bold text-purple-950 text-sm mb-3">Ontologi & Format Payload Standar (Contoh JSON)</h4>
          <div className="bg-purple-950 p-4 rounded-xl font-mono text-[11px] text-pink-200 overflow-x-auto border border-purple-900 shadow-md">
            <pre>
{`{
  "id": "G01",
  "ts": 1788405530,
  "vr": 220.5, "vs": 221.2, "vt": 219.8,
  "ir": 4.82,  "is": 4.75,  "it": 4.91,
  "tr": 48.5,  "ts_t": 51.2,"tt": 49.8,
  "p": 3.15,   "f": 50.0,   "st": 0,
  "csq": 24,   "kb": 2150
}`}
            </pre>
          </div>
          <div className="mt-3 flex items-center space-x-2 text-xs text-purple-900 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Format Payload Sesuai Standar Telemetri IoT PLN UP3 Mojokerto</span>
          </div>
        </div>
      </div>
    </div>
  );
}

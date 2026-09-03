import React from "react";
import { GitBranch, Database, ShieldAlert, Wifi, Server, CheckCircle2 } from "lucide-react";

interface LineageTabProps {
  selectedGardu: any;
}

export default function LineageTab({ selectedGardu }: LineageTabProps) {
  return (
    <div className="glass-panel rounded-2xl p-6 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <GitBranch className="h-64 w-64 text-sky-400" />
      </div>

      <div className="relative z-10">
        <h3 className="font-extrabold text-sky-100 text-lg mb-6 flex items-center space-x-2">
          <GitBranch className="h-5 w-5 text-cyan-300" />
          <span>Data Lineage & Ontologi Sistem</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Node 1: Sensor & Edge */}
          <div className="p-4.5 rounded-xl bg-sky-950/60 border border-sky-400/30 relative shadow-lg">
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-sky-400/40"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-sm shadow-cyan-400"></div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mb-3">
              <Wifi className="h-5 w-5 text-cyan-300" />
            </div>
            <h4 className="font-bold text-sky-100 text-sm mb-1">1. Edge Node (Gardu)</h4>
            <p className="text-xs text-sky-300/70">ESP32 + Modbus membaca meter MAX485 & 3x Suhu IR (MLX90614). Transmisi MQTT (4G LTE).</p>
            <div className="mt-3 px-2 py-1 rounded bg-sky-950 border border-sky-400/25 text-[10px] font-mono text-cyan-300">
              Source: {selectedGardu.id}
            </div>
          </div>

          {/* Node 2: Message Broker */}
          <div className="p-4.5 rounded-xl bg-sky-950/60 border border-sky-400/30 relative shadow-lg">
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-sky-400/40"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-sm shadow-cyan-400"></div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center mb-3">
              <Server className="h-5 w-5 text-sky-300" />
            </div>
            <h4 className="font-bold text-sky-100 text-sm mb-1">2. EMQX Cloud MQTT Broker</h4>
            <p className="text-xs text-sky-300/70">Pusat penerima pesan telemetri (Pub/Sub) WebSocket SSL (`wss://broker.emqx.io:8084`).</p>
            <div className="mt-3 px-2 py-1 rounded bg-sky-950 border border-sky-400/25 text-[10px] font-mono text-sky-300">
              Topic: gapin/gardu/G01/telemetry
            </div>
          </div>

          {/* Node 3: Processing & DB */}
          <div className="p-4.5 rounded-xl bg-sky-950/60 border border-sky-400/30 relative shadow-lg">
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
              <div className="h-0.5 w-6 bg-sky-400/40"></div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-sm shadow-cyan-400"></div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center mb-3">
              <Database className="h-5 w-5 text-emerald-300" />
            </div>
            <h4 className="font-bold text-sky-100 text-sm mb-1">3. Backend & TimescaleDB</h4>
            <p className="text-xs text-sky-300/70">Node.js backend mem-parsing payload JSON short keys, menyimpan ke DB deret waktu.</p>
            <div className="mt-3 px-2 py-1 rounded bg-sky-950 border border-sky-400/25 text-[10px] font-mono text-emerald-300">
              Format: JSON Short Keys (~140B)
            </div>
          </div>

          {/* Node 4: Web UI & AI */}
          <div className="p-4.5 rounded-xl bg-sky-950/60 border border-sky-400/30 shadow-lg">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center mb-3">
              <ShieldAlert className="h-5 w-5 text-amber-300" />
            </div>
            <h4 className="font-bold text-sky-100 text-sm mb-1">4. GAPIN UI & ML Model</h4>
            <p className="text-xs text-sky-300/70">Next.js Stitch Theme Dashboard & Prophet/Isolation Forest (Anomaly Detection).</p>
            <div className="mt-3 px-2 py-1 rounded bg-sky-950 border border-sky-400/25 text-[10px] font-mono text-amber-300">
              Client: Browser / WebSocket
            </div>
          </div>
        </div>

        <div className="bg-sky-950/80 border border-sky-400/30 rounded-xl p-4.5 shadow-inner">
          <h4 className="font-bold text-sky-100 text-sm mb-3">Ontologi & Format Payload Standar (Contoh JSON)</h4>
          <div className="bg-[#051329] p-4 rounded-xl font-mono text-[11px] text-sky-200 overflow-x-auto border border-sky-400/30 shadow-md">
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
          <div className="mt-3 flex items-center space-x-2 text-xs text-sky-300/80 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            <span>Format Payload Sesuai Standar Telemetri IoT PLN UP3 Mojokerto</span>
          </div>
        </div>
      </div>
    </div>
  );
}

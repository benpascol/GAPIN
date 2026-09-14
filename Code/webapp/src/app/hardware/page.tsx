"use client";

import React, { useState } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import {
  Radio,
  Cpu,
  HardDrive,
  Wifi,
  Server,
  RefreshCw,
  Clock,
  ShieldCheck,
  AlertCircle,
  Sliders,
  Send,
  CheckCircle2,
  Activity,
  Terminal,
} from "lucide-react";

export default function HardwarePage() {
  const { selectedGardu, mqttConnected, sendDownlinkCommand, currentData } = useTelemetry();

  const [downlinkInterval, setDownlinkInterval] = useState<number>(10);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString("id-ID")}] System initialized. Node ${selectedGardu.id} telemetry stream ACTIVE.`,
    `[${new Date().toLocaleTimeString("id-ID")}] Indosat Cisco Jasper M2M Session registered on APN iot.indosat.com`,
    `[${new Date().toLocaleTimeString("id-ID")}] Modbus RTU RS-485 bus polled 3x PZEM-004T devices: 0 errors`,
  ]);
  const [isSending, setIsSending] = useState(false);

  const addLog = (msg: string) => {
    setConsoleLogs((prev) => [`[${new Date().toLocaleTimeString("id-ID")}] ${msg}`, ...prev.slice(0, 19)]);
  };

  const handleRestart = async () => {
    if (!confirm(`Apakah Anda yakin ingin mengirim sinyal RESTART ke Node ${selectedGardu.name}?`)) return;
    setIsSending(true);
    addLog(`Mengirim remote downlink command: RESTART ke topic gapin/gardu/${selectedGardu.id}/cmd...`);
    const success = await sendDownlinkCommand("RESTART");
    if (success) {
      addLog(`Command RESTART berhasil dipublish ke broker EMQX Cloud. Menunggu ACK ESP32...`);
    } else {
      addLog(`Gagal mengirim command RESTART. Periksa status broker MQTT.`);
    }
    setIsSending(false);
  };

  const handleSyncRTC = async () => {
    setIsSending(true);
    addLog(`Mengirim downlink SYNC_RTC ke ESP32...`);
    const success = await sendDownlinkCommand("SYNC_RTC", { timestamp: new Date().toISOString() });
    if (success) {
      addLog(`Command SYNC_RTC berhasil. Jam DS3231 RTC disinkronkan dengan NTP Server.`);
    }
    setIsSending(false);
  };

  const handleUpdateInterval = async () => {
    setIsSending(true);
    addLog(`Mengubah telemetry transmission interval ke ${downlinkInterval} detik...`);
    const success = await sendDownlinkCommand("SET_INTERVAL", { intervalSeconds: downlinkInterval });
    if (success) {
      addLog(`Interval baru ${downlinkInterval}s berhasil dikonfigurasi ke firmware.`);
    }
    setIsSending(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4" />
            Telemetri Perangkat Keras & M2M
          </div>
          <h2 className="text-xl font-extrabold text-slate-100">
            Diagnostik Node IoT & Indosat Cisco Jasper
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitoring kondisi modem 4G LTE A7670C, integritas bus RS-485 Modbus RTU, sensor suhu I2C, dan kontrol remote downlink.
          </p>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-300 font-medium">Node ID:</span>
          <span className="font-mono font-bold text-cyan-400">{selectedGardu.id}</span>
        </div>
      </div>

      {/* Grid: 2 Main Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Indosat Cisco Jasper M2M Panel */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-cyan-400" />
              <span className="font-bold text-slate-200 text-sm">Indosat Cisco Jasper M2M</span>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              SIM 4G LTE
            </span>
          </div>

          {/* Signal & Quota Gauge */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Kekuatan Sinyal (CSQ):</span>
              <div className="flex items-center gap-2">
                <div className="flex items-end gap-1 h-4">
                  <div className="w-1 h-1.5 bg-emerald-400 rounded-sm"></div>
                  <div className="w-1 h-2.5 bg-emerald-400 rounded-sm"></div>
                  <div className="w-1 h-3.5 bg-emerald-400 rounded-sm"></div>
                  <div className="w-1 h-4 bg-emerald-400 rounded-sm"></div>
                </div>
                <span className="font-mono font-bold text-emerald-400 text-xs">28 / 31 (-61 dBm)</span>
              </div>
            </div>

            {/* Quota Progress */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Kuota Terpakai Bulan Ini:</span>
                <span className="font-mono font-bold text-slate-200">1.84 / 2.00 GB (92%)</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full w-[92%]"></div>
              </div>
              <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
                <span>Sisa Kuota: 160 MB</span>
                <span>Reset Tagihan: Tgl 1 Tiap Bulan</span>
              </div>
            </div>
          </div>

          {/* Network Specifications */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2 rounded-lg bg-slate-950/50 border border-slate-800/60">
              <span className="text-slate-400">Modem Chipset:</span>
              <span className="font-mono text-slate-200 font-semibold">SIMCom A7670C (Cat-1)</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-slate-950/50 border border-slate-800/60">
              <span className="text-slate-400">APN Privat:</span>
              <span className="font-mono text-cyan-300 font-semibold">iot.indosat.com</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-slate-950/50 border border-slate-800/60">
              <span className="text-slate-400">IP Private VPN:</span>
              <span className="font-mono text-slate-200 font-semibold">10.142.88.24</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-slate-950/50 border border-slate-800/60">
              <span className="text-slate-400">Latency ke Cloud:</span>
              <span className="font-mono text-emerald-400 font-semibold">~48 ms</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-slate-950/50 border border-slate-800/60">
              <span className="text-slate-400">Packet Loss Rate:</span>
              <span className="font-mono text-emerald-400 font-semibold">0.0%</span>
            </div>
          </div>
        </div>

        {/* Column 2: Sensor Health Matrix (Modbus & I2C) */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              <span className="font-bold text-slate-200 text-sm">Health Matrix Sensor & Bus</span>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Bus Health
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* PZEM Phase R */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-200">PZEM-004T Fasa R</div>
                <div className="text-[10px] text-slate-400">Modbus Addr: 0x01 • 9600 Baud</div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ONLINE (0 Loss)
              </div>
            </div>

            {/* PZEM Phase S */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-200">PZEM-004T Fasa S</div>
                <div className="text-[10px] text-slate-400">Modbus Addr: 0x02 • 9600 Baud</div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ONLINE (0 Loss)
              </div>
            </div>

            {/* PZEM Phase T */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-200">PZEM-004T Fasa T</div>
                <div className="text-[10px] text-slate-400">Modbus Addr: 0x03 • 9600 Baud</div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ONLINE (0 Loss)
              </div>
            </div>

            {/* MLX90614 Contactless IR */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-200">MLX90614 Trafo IR Sensor</div>
                <div className="text-[10px] text-slate-400">I2C Addr: 0x5A • Emissivity 0.95</div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ACK OK ({currentData.tempCableT || 45}°C)
              </div>
            </div>

            {/* DS3231 RTC */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-200">DS3231 Precision RTC</div>
                <div className="text-[10px] text-slate-400">I2C Addr: 0x68 • CR2032 Battery</div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                3.14V (Good)
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Remote Downlink Actions & Console */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-slate-200 text-sm">Remote Downlink Command</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                MQTT Downlink
              </span>
            </div>

            {/* Downlink Action Buttons */}
            <div className="space-y-3 my-4">
              {/* Telemetry Interval Selector */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span className="font-bold">Interval Kirim Telemetri:</span>
                  <span className="font-mono text-cyan-400 font-bold">{downlinkInterval} detik</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={downlinkInterval}
                    onChange={(e) => setDownlinkInterval(+e.target.value)}
                    className="flex-1 accent-cyan-400"
                  />
                  <button
                    onClick={handleUpdateInterval}
                    disabled={isSending}
                    className="py-1 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] transition-colors"
                  >
                    Set
                  </button>
                </div>
                <div className="text-[10px] text-slate-500">
                  *Gunakan 30-60s untuk menghemat kuota M2M, 5-10s untuk monitoring intensif.
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleSyncRTC}
                  disabled={isSending}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
                >
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Sync Jam RTC</span>
                </button>

                <button
                  onClick={handleRestart}
                  disabled={isSending}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-rose-400" />
                  <span>Restart Node</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mini Downlink Console Output */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-[11px] font-mono">
            <div className="flex items-center gap-1.5 text-slate-400 pb-1 border-b border-slate-800">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>Downlink Console Output</span>
            </div>
            <div className="max-h-28 overflow-y-auto space-y-1 text-slate-300 custom-scrollbar pt-1">
              {consoleLogs.map((log, idx) => (
                <div key={idx} className="truncate text-[10px]">
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

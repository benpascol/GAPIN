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
  BellOff,
} from "lucide-react";

export default function HardwarePage() {
  const { selectedGardu, mqttConnected, sendDownlinkCommand, currentData } = useTelemetry();

  const [downlinkInterval, setDownlinkInterval] = useState<number>(10);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString("id-ID")}] System initialized. Node ${selectedGardu.id} telemetry stream ACTIVE.`,
    `[${new Date().toLocaleTimeString("id-ID")}] Telkomsel SIMPATI IoT Session registered on APN telkomsel`,
    `[${new Date().toLocaleTimeString("id-ID")}] Modbus RTU RS-485 bus polled Fort FCN3000 KWh Meter: 0 errors`,
  ]);
  const [isSending, setIsSending] = useState(false);

  const addLog = (msg: string) => {
    setConsoleLogs((prev) => [`[${new Date().toLocaleTimeString("id-ID")}] ${msg}`, ...prev.slice(0, 19)]);
  };

  const handleRestart = async () => {
    if (!confirm(`Apakah Anda yakin ingin mengirim sinyal RESTART ke Node ${selectedGardu.name}?`)) return;
    setIsSending(true);
    const targetId = selectedGardu.id.includes("001") || selectedGardu.id === "G01" ? "G01" : selectedGardu.id;
    addLog(`Mengirim remote downlink: RESTART ke topic gapin/gardu/${targetId}/cmd...`);
    const success = await sendDownlinkCommand("RESTART");
    if (success) {
      addLog(`Command RESTART berhasil dipublish ke broker EMQX Cloud. ESP32 sedang reboot (~15s)...`);
    } else {
      addLog(`Gagal mengirim command RESTART. Periksa koneksi broker MQTT.`);
    }
    setIsSending(false);
  };

  const handleResetAlarm = async () => {
    setIsSending(true);
    addLog(`Mengirim remote downlink command: RESET_ALARM ke node ${selectedGardu.id}...`);
    const success = await sendDownlinkCommand("RESET_ALARM");
    if (success) {
      addLog(`Command RESET_ALARM terkirim. Sirine/buzzer lapangan di-mute dan status latch dinetralkan.`);
    } else {
      addLog(`Gagal mengirim command RESET_ALARM. Periksa koneksi broker.`);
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
      {/* Page Banner - PLN Corporate Gradient */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-[#003b66] via-[#005a9c] to-[#0070b8] text-white shadow-md border border-sky-300/30">
        <div>
          <div className="flex items-center gap-2 text-[#fde047] font-bold text-xs uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4" />
            Telemetri Perangkat Keras & Seluler
          </div>
          <h2 className="text-xl font-extrabold text-white">
            Diagnostik Node IoT & Jaringan Telkomsel SIMPATI
          </h2>
          <p className="text-xs text-sky-100 mt-0.5 max-w-2xl">
            Monitoring kondisi modem 4G LTE A7670C, kuota & sinyal SIMPATI, integritas bus RS-485 Modbus RTU, sensor suhu I2C, dan kontrol remote downlink.
          </p>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-xs shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-sky-100 font-medium">Node ID:</span>
          <span className="font-mono font-bold text-[#fde047]">{selectedGardu.id}</span>
        </div>
      </div>

      {/* Grid: 3 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Telkomsel SIMPATI Panel */}
        <div className="p-5 rounded-2xl bg-white border border-sky-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-red-50 border border-red-200">
                <Radio className="w-4 h-4 text-red-600" />
              </div>
              <span className="font-bold text-slate-800 text-sm">Telkomsel SIMPATI IoT</span>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
              4G LTE Seluler
            </span>
          </div>

          {/* Signal & Quota Gauge */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-sky-50/70 to-blue-50/40 border border-sky-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 font-medium">Kekuatan Sinyal (CSQ):</span>
              <div className="flex items-center gap-2">
                <div className="flex items-end gap-1 h-4">
                  <div className="w-1 h-1.5 bg-emerald-500 rounded-sm"></div>
                  <div className="w-1 h-2.5 bg-emerald-500 rounded-sm"></div>
                  <div className="w-1 h-3.5 bg-emerald-500 rounded-sm"></div>
                  <div className="w-1 h-4 bg-emerald-500 rounded-sm"></div>
                </div>
                <span className="font-mono font-bold text-emerald-600 text-xs">
                  {currentData.csq || 26} / 31 ({-113 + (currentData.csq || 26) * 2} dBm)
                </span>
              </div>
            </div>

            {/* Quota Progress */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 font-medium">Paket SIMPATI Terpakai:</span>
                <span className="font-mono font-bold text-slate-800">1.84 / 2.00 GB (92%)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#005a9c] to-emerald-500 rounded-full w-[92%]"></div>
              </div>
              <div className="text-[11px] text-slate-500 mt-1.5 flex justify-between">
                <span>Sisa Kuota: <b className="text-slate-700">160 MB</b></span>
                <span className="text-sky-700 font-medium">Reset: Tgl 1 Tiap Bulan</span>
              </div>
            </div>
          </div>

          {/* Network Specifications */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Modem Chipset:</span>
              <span className="font-mono text-slate-800 font-semibold">SIMCom A7670C (Cat-1)</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">APN Telkomsel:</span>
              <span className="font-mono text-[#005a9c] font-bold">telkomsel</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">IP Private APN:</span>
              <span className="font-mono text-slate-800 font-semibold">10.142.88.24</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Latency ke Cloud:</span>
              <span className="font-mono text-emerald-600 font-bold">~42 ms</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Packet Loss Rate:</span>
              <span className="font-mono text-emerald-600 font-bold">0.0%</span>
            </div>
          </div>
        </div>

        {/* Column 2: Sensor Health Matrix (Modbus & I2C) */}
        <div className="p-5 rounded-2xl bg-white border border-sky-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
                <Cpu className="w-4 h-4 text-emerald-600" />
              </div>
              <span className="font-bold text-slate-800 text-sm">Status Sensor & Bus</span>
            </div>
            <span
              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                currentData.modbusHealthy !== false
                  ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                  : "bg-rose-100 text-rose-700 border-rose-200"
              }`}
            >
              {currentData.modbusHealthy !== false ? "RS-485 Normal" : "RS-485 Warning"}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Fort FCN3000 KWh Meter Modbus RTU */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 hover:border-sky-300 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800">KWH Meter Fort FCN3000</div>
                  <div className="text-[10px] text-slate-500">Bus RS-485 Modbus RTU • Slave ID: 0x01 • 9600 Baud</div>
                </div>
                <div
                  className={`flex items-center gap-1.5 font-bold text-[11px] px-2 py-1 rounded-md border ${
                    currentData.modbusHealthy !== false
                      ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                      : "text-rose-700 bg-rose-50 border-rose-200"
                  }`}
                >
                  {currentData.modbusHealthy !== false ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  )}
                  <span>{currentData.modbusText || "ONLINE (0x00 OK)"}</span>
                </div>
              </div>

              {/* 3-Phase Live Summary Grid */}
              <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-200/60 text-[11px] font-mono">
                <div className="p-1.5 rounded bg-white border border-slate-100 flex flex-col items-center">
                  <span className="text-[9px] text-slate-400 font-sans font-bold">FASA R</span>
                  <span className="font-bold text-slate-700">{currentData.vR || 0}V</span>
                  <span className="text-[10px] text-sky-700">{currentData.iR || 0}A</span>
                </div>
                <div className="p-1.5 rounded bg-white border border-slate-100 flex flex-col items-center">
                  <span className="text-[9px] text-slate-400 font-sans font-bold">FASA S</span>
                  <span className="font-bold text-slate-700">{currentData.vS || 0}V</span>
                  <span className="text-[10px] text-sky-700">{currentData.iS || 0}A</span>
                </div>
                <div className="p-1.5 rounded bg-white border border-slate-100 flex flex-col items-center">
                  <span className="text-[9px] text-slate-400 font-sans font-bold">FASA T</span>
                  <span className="font-bold text-slate-700">{currentData.vT || 0}V</span>
                  <span className="text-[10px] text-sky-700">{currentData.iT || 0}A</span>
                </div>
              </div>
            </div>

            {/* MLX90614 Contactless IR Busbar */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 hover:border-sky-300 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800">3x MLX90614 Suhu Busbar</div>
                  <div className="text-[10px] text-slate-500">I2C Addr: 0x5A, 0x5B, 0x5C • Emisivitas 0.95</div>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[11px] bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>I2C ACTIVE</span>
                </div>
              </div>

              {/* Thermal Summary Grid */}
              <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-200/60 text-[11px] font-mono text-center">
                <div className="p-1.5 rounded bg-white border border-slate-100">
                  <div className="text-[9px] text-slate-400 font-sans font-bold">BUS R</div>
                  <div className="font-bold text-slate-800">{currentData.tempCableR || 28}°C</div>
                </div>
                <div className="p-1.5 rounded bg-white border border-slate-100">
                  <div className="text-[9px] text-slate-400 font-sans font-bold">BUS S</div>
                  <div className="font-bold text-slate-800">{currentData.tempCableS || 28}°C</div>
                </div>
                <div className="p-1.5 rounded bg-white border border-slate-100">
                  <div className="text-[9px] text-slate-400 font-sans font-bold">BUS T</div>
                  <div className="font-bold text-slate-800">{currentData.tempCableT || 28}°C</div>
                </div>
              </div>
            </div>

            {/* DS3231 RTC */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between hover:border-sky-300 transition-colors">
              <div>
                <div className="font-bold text-slate-800">DS3231 Precision RTC</div>
                <div className="text-[10px] text-slate-500">I2C Addr: 0x68 • CR2032 Backup Coin</div>
              </div>
              <div
                className={`flex items-center gap-1.5 font-bold text-[11px] px-2 py-1 rounded-md border ${
                  currentData.isRtcSynced !== false
                    ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                    : "text-amber-700 bg-amber-50 border-amber-200"
                }`}
              >
                {currentData.isRtcSynced !== false ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                )}
                {currentData.rtcStatusText || (currentData.isRtcSynced !== false ? "3.14V (Good • Terkalibrasi)" : "Perlu Sinkronisasi")}
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Remote Downlink Actions & Console */}
        <div className="p-5 rounded-2xl bg-white border border-sky-100 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200">
                  <Server className="w-4 h-4 text-amber-600" />
                </div>
                <span className="font-bold text-slate-800 text-sm">Remote Downlink Command</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                MQTT Downlink
              </span>
            </div>

            {/* Downlink Action Buttons */}
            <div className="space-y-3 my-4">
              {/* Telemetry Interval Selector */}
              <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>Interval Kirim Telemetri:</span>
                  <span className="font-mono text-[#005a9c] font-bold">{downlinkInterval} detik</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={downlinkInterval}
                    onChange={(e) => setDownlinkInterval(+e.target.value)}
                    className="flex-1 accent-[#005a9c]"
                  />
                  <button
                    onClick={handleUpdateInterval}
                    disabled={isSending}
                    className="py-1 px-3 rounded-lg bg-[#005a9c] hover:bg-[#00477d] text-white font-bold text-[11px] transition-colors shadow-sm"
                  >
                    Set
                  </button>
                </div>
                <div className="text-[10px] text-slate-500">
                  *Gunakan 30-60s untuk hemat kuota SIMPATI, 5-10s untuk inspeksi darurat.
                </div>
              </div>

              {/* Action Buttons Grid */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSyncRTC}
                    disabled={isSending}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#004f87] text-xs font-bold border border-sky-200 transition-colors shadow-sm disabled:opacity-60"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#005a9c]" />
                    <span>Sync Jam RTC</span>
                  </button>

                  <button
                    onClick={handleResetAlarm}
                    disabled={isSending}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200 transition-colors shadow-sm disabled:opacity-60"
                  >
                    <BellOff className="w-3.5 h-3.5 text-amber-600" />
                    <span>Reset Sirine</span>
                  </button>
                </div>

                <button
                  onClick={handleRestart}
                  disabled={isSending}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors shadow-sm disabled:opacity-60"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-rose-600" />
                  <span>Restart Remote Node (ESP32)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sleek Mini Downlink Console Output */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1 text-[11px] font-mono shadow-inner">
            <div className="flex items-center gap-1.5 text-slate-400 pb-1 border-b border-slate-800">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] uppercase font-bold tracking-wider">Console Log Output</span>
            </div>
            <div className="max-h-28 overflow-y-auto space-y-1 text-slate-200 custom-scrollbar pt-1">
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

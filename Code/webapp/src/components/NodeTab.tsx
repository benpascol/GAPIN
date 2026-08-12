import React from "react";
import { Cpu, HardDrive } from "lucide-react";

interface NodeTabProps {
  selectedGardu: any;
  currentSnapshot: any;
}

export default function NodeTab({ selectedGardu, currentSnapshot }: NodeTabProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="font-bold text-slate-100 text-sm mb-4 flex items-center space-x-2">
          <Cpu className="h-5 w-5 text-cyan-400" />
          <span>Spesifikasi Hardware Node IoT ({selectedGardu.id})</span>
        </h3>
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Mikrokontroler Utama</span>
            <span className="font-mono text-slate-200">ESP32-WROOM-32U DevKitC V4</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Modem Telekomunikasi 4G</span>
            <span className="font-mono text-slate-200">SIMCom A7670C (LTE Cat-1)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Antarmuka RS485 Meter</span>
            <span className="font-mono text-slate-200">Modul XY-017 (MAX485/SP3485)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Sensor Suhu Kabel (R, S, T)</span>
            <span className="font-mono text-amber-400 font-semibold">3x Probe DS18B20 (1-Wire Bus)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Sensor Suhu Ruang Panel</span>
            <span className="font-mono text-emerald-400 font-semibold">1x Sensor Enclosure (Ambient)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Real-Time Clock (RTC)</span>
            <span className="font-mono text-slate-200">DS3231 I2C (Precision TCXO)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Catu Daya (Power Supply)</span>
            <span className="font-mono text-slate-200">MeanWell LRS-35-5 (5V/7A SMPS)</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="font-bold text-slate-100 text-sm mb-4 flex items-center space-x-2">
          <HardDrive className="h-5 w-5 text-emerald-400" />
          <span>Telemetri Operasional & Kesehatan Node</span>
        </h3>
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Modbus Read Status</span>
            <span className="font-mono text-emerald-400 font-bold">OK (0 Errors)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Status 4 Channel Sensor Suhu</span>
            <span className="font-mono text-emerald-400 font-bold">OK (4 Probe Active)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Suhu Kabel Tertinggi (Max)</span>
            <span className="font-mono text-amber-400 font-bold">{Math.max(currentSnapshot.tempCableR, currentSnapshot.tempCableS, currentSnapshot.tempCableT)} °C (Kabel T)</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Suhu Ruang Panel Gardu</span>
            <span className="font-mono text-slate-200">{currentSnapshot.tempRoom} °C</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Sisa Memori SRAM (ESP32)</span>
            <span className="font-mono text-cyan-400 font-bold">280 KB Free</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Status Penyimpanan Buffer</span>
            <span className="font-mono text-slate-200">0 Cached Messages</span>
          </div>
        </div>
      </div>
    </div>
  );
}

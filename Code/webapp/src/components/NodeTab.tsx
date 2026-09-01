import React from "react";
import { Cpu, HardDrive, Wifi } from "lucide-react";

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

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl md:col-span-2">
        <h3 className="font-bold text-slate-100 text-sm mb-4 flex items-center space-x-2">
          <Wifi className="h-5 w-5 text-yellow-400" />
          <span>Monitoring SIM Card IoT M2M & Konektivitas 4G LTE (Modem A7670C)</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400">Provider & Kartu SIM</div>
            <div className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse"></span>
              Indosat Ooredoo M2M (IM3)
            </div>
            <div className="text-[11px] font-mono text-slate-500">ICCID: 8962 0101 2345 6789 0123</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400">Sisa Kuota Data M2M (Bulanan)</div>
            <div className="font-bold text-yellow-400 text-base font-mono">
              1.62 GB <span className="text-xs text-slate-400 font-normal">/ 2.00 GB (81% Tersedia)</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-1">
              <div className="bg-gradient-to-r from-yellow-500 to-emerald-400 h-full rounded-full" style={{ width: "81%" }}></div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400">Status Jaringan & REST API</div>
            <div className="font-semibold text-emerald-400 text-sm flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              Cisco Jasper API: OK (Active)
            </div>
            <div className="text-[11px] font-mono text-slate-400">APN: indosat.m2m | Signal: -73 dBm (Strong)</div>
          </div>
        </div>
      </div>
    </div>
  );
}

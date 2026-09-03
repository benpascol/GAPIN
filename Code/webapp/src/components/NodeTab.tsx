import React from "react";
import { Cpu, HardDrive, Wifi } from "lucide-react";

interface NodeTabProps {
  selectedGardu: any;
  currentSnapshot: any;
}

export default function NodeTab({ selectedGardu, currentSnapshot }: NodeTabProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl">
        <h3 className="font-extrabold text-pink-100 text-sm mb-4 flex items-center space-x-2">
          <Cpu className="h-5 w-5 text-pink-300" />
          <span>Spesifikasi Hardware Node IoT ({selectedGardu.id})</span>
        </h3>
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Mikrokontroler Utama</span>
            <span className="font-mono text-pink-100 font-semibold">ESP32-WROOM-32U DevKitC V4</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Modem Telekomunikasi 4G</span>
            <span className="font-mono text-pink-100 font-semibold">SIMCom A7670C (LTE Cat-1)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Antarmuka RS485 Meter</span>
            <span className="font-mono text-pink-100 font-semibold">Modul MAX485 (DE/RE Auto Flush)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Sensor Suhu Kabel (R, S, T)</span>
            <span className="font-mono text-amber-300 font-bold">3x MLX90614 (0x5A, 0x5B, 0x5C)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Sensor Suhu Ruang Panel</span>
            <span className="font-mono text-emerald-300 font-bold">1x Sensor Enclosure (Ambient)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Real-Time Clock (RTC)</span>
            <span className="font-mono text-fuchsia-300 font-semibold">DS3231SN I2C (Precision Quartz TCXO)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Catu Daya (Power Supply)</span>
            <span className="font-mono text-pink-100 font-semibold">SMPS Industri 5V 3A (15W) + Elco</span>
          </div>
        </div>
      </div>

      <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl">
        <h3 className="font-extrabold text-pink-100 text-sm mb-4 flex items-center space-x-2">
          <HardDrive className="h-5 w-5 text-emerald-300" />
          <span>Telemetri Operasional & Kesehatan Node</span>
        </h3>
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Modbus Read Status</span>
            <span className="font-mono text-emerald-300 font-bold">OK (Multi-Block Read)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Status Channel Sensor Suhu</span>
            <span className="font-mono text-emerald-300 font-bold">OK (3 IR Probe ACK)</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Suhu Kabel Tertinggi (Max)</span>
            <span className="font-mono text-amber-300 font-bold">{Math.max(currentSnapshot.tempCableR, currentSnapshot.tempCableS, currentSnapshot.tempCableT)} °C</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Suhu Ruang Panel Gardu</span>
            <span className="font-mono text-pink-100 font-semibold">{currentSnapshot.tempRoom} °C</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Sisa Memori SRAM (ESP32)</span>
            <span className="font-mono text-fuchsia-300 font-bold">280 KB Free</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/80 border border-pink-400/30 flex justify-between">
            <span className="text-pink-200/80">Status Flash NVS (Byte Counter)</span>
            <span className="font-mono text-pink-100 font-semibold">Active & Saved</span>
          </div>
        </div>
      </div>

      <div className="glass-panel-pink rounded-2xl p-6 shadow-2xl md:col-span-2">
        <h3 className="font-extrabold text-pink-100 text-sm mb-4 flex items-center space-x-2">
          <Wifi className="h-5 w-5 text-amber-300" />
          <span>Monitoring SIM Card IoT M2M & Konektivitas 4G LTE (Modem A7670C)</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-purple-950/80 border border-pink-400/30 space-y-1">
            <div className="text-xs text-pink-200/80">Provider & Kartu SIM</div>
            <div className="font-bold text-pink-100 text-sm flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
              Indosat Ooredoo M2M (IM3)
            </div>
            <div className="text-[11px] font-mono text-pink-300">ICCID: 8962 0100 0018 2557 6743</div>
          </div>

          <div className="p-4 rounded-xl bg-purple-950/80 border border-pink-400/30 space-y-1">
            <div className="text-xs text-pink-200/80">Sisa Kuota Data M2M (Bulanan)</div>
            <div className="font-bold text-pink-300 text-base font-mono">
              1.62 GB <span className="text-xs text-pink-200/70 font-normal">/ 2.00 GB (81% Tersedia)</span>
            </div>
            <div className="w-full bg-purple-900/80 h-2 rounded-full overflow-hidden mt-1 border border-pink-500/20">
              <div className="bg-gradient-to-r from-pink-400 to-fuchsia-400 h-full rounded-full" style={{ width: "81%" }}></div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-purple-950/80 border border-pink-400/30 space-y-1">
            <div className="text-xs text-pink-200/80">Status Jaringan & REST API</div>
            <div className="font-bold text-emerald-300 text-sm flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              Cisco Jasper API: OK (Active)
            </div>
            <div className="text-[11px] font-mono text-pink-200/80">APN: m2m.indosat.com | Signal: -73 dBm (Strong)</div>
          </div>
        </div>
      </div>
    </div>
  );
}

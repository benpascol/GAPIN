"use client";

import React, { useState } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import {
  exportDailyShiftReportPDF,
  exportTelemetryCSV,
} from "@/lib/reportGenerator";
import {
  FileText,
  Download,
  Clock,
  Calendar,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Trash2,
  Sun,
  Moon,
  Zap,
  TrendingUp,
} from "lucide-react";

interface LogbookEntry {
  id: string;
  time: string;
  operator: string;
  category: "Inspeksi" | "Manuver" | "Anomali" | "Pemeliharaan";
  notes: string;
}

export default function LaporanPage() {
  const { selectedGardu, currentData, chartData } = useTelemetry();

  // Shift Logbook State
  const [operatorName, setOperatorName] = useState("Hariadi - Regu Yantek A");
  const [logCategory, setLogCategory] = useState<LogbookEntry["category"]>("Inspeksi");
  const [logNotes, setLogNotes] = useState("");
  const [logbookList, setLogbookList] = useState<LogbookEntry[]>([
    {
      id: "LOG-01",
      time: "08:15:00",
      operator: "Hariadi - Regu Yantek A",
      category: "Inspeksi",
      notes: "Inspeksi visual awal shift: Kondisi fisik trafo bersih, level oli normal, tidak ada rembesan pada gasket bushing.",
    },
    {
      id: "LOG-02",
      time: "11:30:20",
      operator: "Rian Pratama",
      category: "Manuver",
      notes: "Pengecekan terminasi kabel jurusan 2 LV panel: Suhu sepatu kabel fasa R terukur 44.5°C dengan thermogun optik.",
    },
    {
      id: "LOG-03",
      time: "14:45:10",
      operator: "Hariadi - Regu Yantek A",
      category: "Pemeliharaan",
      notes: "Pembersihan grounding busbar panel LV dan verifikasi tegangan fasa-netral stabil di 228V.",
    },
  ]);

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logNotes.trim()) return;

    const newLog: LogbookEntry = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      time: new Date().toLocaleTimeString("id-ID"),
      operator: operatorName,
      category: logCategory,
      notes: logNotes,
    };

    setLogbookList([newLog, ...logbookList]);
    setLogNotes("");
  };

  const handleDeleteLog = (id: string) => {
    setLogbookList(logbookList.filter((l) => l.id !== id));
  };

  // WBP vs LWBP Calculations
  const avgLoadAmps = ((currentData.iR + currentData.iS + currentData.iT) / 3) || 55;
  const peakWbpEstimateAmps = Math.round(avgLoadAmps * 1.35);
  const lowLwbpEstimateAmps = Math.round(avgLoadAmps * 0.72);
  const transformerCapacityAmps = 144; // 100 kVA 3-phase = ~144A per fasa pada 400V
  const wbpPercentage = Math.min(100, Math.round((peakWbpEstimateAmps / transformerCapacityAmps) * 100));
  const lwbpPercentage = Math.min(100, Math.round((lowLwbpEstimateAmps / transformerCapacityAmps) * 100));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            Dokumentasi & Administrasi Operasional
          </div>
          <h2 className="text-xl font-extrabold text-slate-100">
            Pusat Laporan Shift & Logbook Digital PLN
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Penyusunan Berita Acara Operasi, rekapitulasi beban jam WBP vs LWBP, buku jurnal piket teknisi, dan unduh dokumen resmi UP3 Mojokerto.
          </p>
        </div>

        {/* Action Export Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => exportDailyShiftReportPDF(selectedGardu, currentData, chartData)}
            className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold transition-all shadow-lg shadow-cyan-600/20"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Laporan PDF</span>
          </button>

          <button
            onClick={() => exportTelemetryCSV(selectedGardu, chartData)}
            className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: WBP vs LWBP Analysis & Shift Summary */}
        <div className="space-y-6">
          {/* WBP vs LWBP Card */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-slate-200 text-sm">Analisis WBP vs LWBP</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                SPLN D3.002
              </span>
            </div>

            {/* WBP (17:00 - 22:00) */}
            <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-amber-400" />
                  Jam WBP (17:00 - 22:00 WIB)
                </span>
                <span className="font-mono font-bold text-amber-400">{wbpPercentage}% Kapasitas</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                  style={{ width: `${wbpPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Estimasi Beban Puncak:</span>
                <span className="font-mono font-bold text-slate-200">{peakWbpEstimateAmps} A</span>
              </div>
            </div>

            {/* LWBP (22:00 - 17:00) */}
            <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-cyan-400" />
                  Jam LWBP (22:00 - 17:00 WIB)
                </span>
                <span className="font-mono font-bold text-cyan-400">{lwbpPercentage}% Kapasitas</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                  style={{ width: `${lwbpPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Rata-Rata Beban Siang:</span>
                <span className="font-mono font-bold text-slate-200">{lowLwbpEstimateAmps} A</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Kapasitas Nominal Trafo:</span>
                <span className="font-mono font-bold text-slate-200">100 kVA (144 A)</span>
              </div>
              <div className="flex justify-between">
                <span>Rasio Beban Puncak (WBP/LWBP):</span>
                <span className="font-mono font-bold text-amber-400">
                  {(peakWbpEstimateAmps / (lowLwbpEstimateAmps || 1)).toFixed(2)}x
                </span>
              </div>
              <div className="flex justify-between">
                <span>Status Pembebanan:</span>
                <span className="font-bold text-emerald-400">NORMAL (Siaga Aman)</span>
              </div>
            </div>
          </div>

          {/* Shift KPI Metrics */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-3">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Ringkasan Indikator Kinerja Shift
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400">Insiden Trip / Padam:</span>
                <span className="font-mono font-bold text-emerald-400">0 Kali (Zero Trip)</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400">Tegangan Rata-Rata Fasa:</span>
                <span className="font-mono font-bold text-slate-200">228.2 V</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400">Suhu Isolasi Maksimal:</span>
                <span className="font-mono font-bold text-amber-400">{currentData.tempCableT || 45}°C</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400">Unbalance Rate NEMA:</span>
                <span className="font-mono font-bold text-cyan-400">4.8% (&lt; 10%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2 & 3: Digital Shift Logbook (Buku Jurnal Operator) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-cyan-400" />
                <span className="font-bold text-slate-100 text-sm">
                  Buku Jurnal Digital Operator Shift
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Catatan kejadian harian, inspeksi gardu, dan manuver jaringan otomatis dicantumkan di PDF dinas.
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              {logbookList.length} Catatan
            </span>
          </div>

          {/* New Entry Form */}
          <form onSubmit={handleAddLog} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-300">Tambah Catatan Jurnal Baru</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Nama Petugas / Regu:</label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Kategori Kegiatan:</label>
                <select
                  value={logCategory}
                  onChange={(e) => setLogCategory(e.target.value as any)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="Inspeksi">Inspeksi Visual & Thermovisi</option>
                  <option value="Manuver">Manuver Beban / Jurusan</option>
                  <option value="Anomali">Temuan Anomali / Warning</option>
                  <option value="Pemeliharaan">Pemeliharaan / Preventif K3</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Uraian Kejadian & Tindakan:</label>
              <textarea
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                placeholder="Tuliskan hasil pengecekan, kondisi fisik gardu, atau tindakan teknis yang dilakukan..."
                rows={2}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                required
              ></textarea>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 py-1.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Simpan Catatan</span>
              </button>
            </div>
          </form>

          {/* Logbook Timeline Table */}
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
            {logbookList.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-cyan-400 font-bold">{log.time}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        log.category === "Anomali"
                          ? "bg-rose-500/20 text-rose-300"
                          : log.category === "Manuver"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {log.category}
                    </span>
                    <span className="text-slate-400 text-[11px]">• {log.operator}</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">{log.notes}</p>
                </div>

                <button
                  onClick={() => handleDeleteLog(log.id)}
                  className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors"
                  title="Hapus Catatan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

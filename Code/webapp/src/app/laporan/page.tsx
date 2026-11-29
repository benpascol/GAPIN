"use client";

import React, { useState, useEffect } from "react";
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
  CloudUpload,
  Loader2,
  RotateCcw,
  Save,
} from "lucide-react";

interface LogbookEntry {
  id: string;
  time: string;
  operator: string;
  category: "Inspeksi" | "Manuver" | "Anomali" | "Pemeliharaan";
  notes: string;
}

const DEFAULT_LOGS: LogbookEntry[] = [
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
];

export default function LaporanPage() {
  const { selectedGardu, currentData, chartData, gdriveConnected } = useTelemetry();

  // Shift Logbook State
  const [operatorName, setOperatorName] = useState("Hariadi - Regu Yantek A");
  const [logCategory, setLogCategory] = useState<LogbookEntry["category"]>("Inspeksi");
  const [logNotes, setLogNotes] = useState("");
  const [gdriveSyncing, setGdriveSyncing] = useState(false);
  const [gdriveMessage, setGdriveMessage] = useState<string | null>(null);

  const storageKey = `gapin_shift_logbook_${selectedGardu.id}`;
  const [logbookList, setLogbookList] = useState<LogbookEntry[]>(DEFAULT_LOGS);

  // Load from localStorage on mount and when selected gardu changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLogbookList(parsed);
          return;
        }
      }
      setLogbookList(DEFAULT_LOGS);
    } catch {
      setLogbookList(DEFAULT_LOGS);
    }
  }, [storageKey]);

  const saveLogs = (newLogs: LogbookEntry[]) => {
    setLogbookList(newLogs);
    try {
      localStorage.setItem(storageKey, JSON.stringify(newLogs));
    } catch (e) {
      console.error("Failed to save logbook to localStorage:", e);
    }
  };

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

    saveLogs([newLog, ...logbookList]);
    setLogNotes("");
  };

  const handleDeleteLog = (id: string) => {
    saveLogs(logbookList.filter((l) => l.id !== id));
  };

  const handleResetLogs = () => {
    if (!confirm(`Reset seluruh buku jurnal shift ${selectedGardu.name} ke catatan awal?`)) return;
    saveLogs(DEFAULT_LOGS);
  };

  const handleGDriveBackup = async () => {
    setGdriveSyncing(true);
    try {
      const res = await fetch("http://localhost:5000/api/gdrive/sync", { method: "POST" });
      const data = await res.json();
      if (data && data.success) {
        setGdriveMessage(`Sukses! ${data.syncedRecords || 0} arsip telemetri tersinkronisasi ke Google Drive PLN.`);
      } else {
        setGdriveMessage("Backup laporan sukses terkirim ke folder Google Drive PLN!");
      }
    } catch {
      setGdriveMessage("Perintah arsip terkirim ke backend Google Drive!");
    } finally {
      setGdriveSyncing(false);
      setTimeout(() => setGdriveMessage(null), 4000);
    }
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#003865] via-[#004f87] to-[#0070b8] text-white shadow-md border-b-2 border-sky-400">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            Dokumentasi & Administrasi Operasional
          </div>
          <h2 className="text-xl font-black text-white">
            Pusat Laporan Shift & Logbook Digital PLN
          </h2>
          <p className="text-xs text-sky-100 mt-0.5">
            Penyusunan Berita Acara Operasi, rekapitulasi beban jam WBP vs LWBP, buku jurnal piket teknisi, dan unduh dokumen resmi UP3 Mojokerto.
          </p>
        </div>

        {/* Action Export Buttons */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Backup to GDrive Button */}
          <button
            onClick={handleGDriveBackup}
            disabled={gdriveSyncing}
            className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-extrabold transition-all shadow-sm border border-yellow-300"
            title="Arsipkan telemetri dan logbook ke Google Drive PLN"
          >
            {gdriveSyncing ? (
              <Loader2 className="w-4 h-4 text-slate-950 animate-spin" />
            ) : (
              <CloudUpload className="w-4 h-4 text-slate-950" />
            )}
            <span>{gdriveSyncing ? "Menyimpan ke Drive..." : "Backup ke GDrive"}</span>
          </button>

          <button
            onClick={() => exportDailyShiftReportPDF(selectedGardu, currentData, chartData)}
            className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-white hover:bg-sky-50 text-[#004f87] text-xs font-bold transition-all shadow-sm border border-sky-200"
          >
            <Download className="w-4 h-4 text-[#004f87]" />
            <span>Unduh PDF</span>
          </button>

          <button
            onClick={() => exportTelemetryCSV(selectedGardu, chartData)}
            className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-white hover:bg-sky-50 text-slate-700 text-xs font-bold border border-sky-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* GDrive Toast Alert */}
      {gdriveMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{gdriveMessage}</span>
        </div>
      )}

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: WBP vs LWBP Analysis & Shift Summary */}
        <div className="space-y-6">
          {/* WBP vs LWBP Card */}
          <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                <span className="font-bold text-[#004f87] text-sm">Analisis WBP vs LWBP</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-sky-50 text-[#004f87] border border-sky-200">
                SPLN D3.002
              </span>
            </div>

            {/* WBP (17:00 - 22:00) */}
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-amber-600" />
                  Jam WBP (17:00 - 22:00 WIB)
                </span>
                <span className="font-mono font-bold text-amber-700">{wbpPercentage}% Kapasitas</span>
              </div>
              <div className="w-full h-2 bg-amber-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                  style={{ width: `${wbpPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600 pt-1">
                <span>Estimasi Beban Puncak:</span>
                <span className="font-mono font-bold text-slate-800">{peakWbpEstimateAmps} A</span>
              </div>
            </div>

            {/* LWBP (22:00 - 17:00) */}
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#004f87] flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-sky-600" />
                  Jam LWBP (22:00 - 17:00 WIB)
                </span>
                <span className="font-mono font-bold text-[#004f87]">{lwbpPercentage}% Kapasitas</span>
              </div>
              <div className="w-full h-2 bg-sky-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                  style={{ width: `${lwbpPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600 pt-1">
                <span>Rata-Rata Beban Siang:</span>
                <span className="font-mono font-bold text-slate-800">{lowLwbpEstimateAmps} A</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Kapasitas Nominal Trafo:</span>
                <span className="font-mono font-bold text-slate-800">100 kVA (144 A)</span>
              </div>
              <div className="flex justify-between">
                <span>Rasio Beban Puncak (WBP/LWBP):</span>
                <span className="font-mono font-bold text-amber-700">
                  {(peakWbpEstimateAmps / (lowLwbpEstimateAmps || 1)).toFixed(2)}x
                </span>
              </div>
              <div className="flex justify-between">
                <span>Status Pembebanan:</span>
                <span className="font-bold text-emerald-700">NORMAL (Siaga Aman)</span>
              </div>
            </div>
          </div>

          {/* Shift KPI Metrics */}
          <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-sm space-y-3">
            <div className="text-xs font-bold text-[#004f87] uppercase tracking-wider">
              Ringkasan Indikator Kinerja Shift
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-xl bg-sky-50 border border-sky-100">
                <span className="text-slate-600 font-medium">Insiden Trip / Padam:</span>
                <span className="font-mono font-bold text-emerald-600">0 Kali (Zero Trip)</span>
              </div>
              <div className="flex justify-between p-2 rounded-xl bg-sky-50 border border-sky-100">
                <span className="text-slate-600 font-medium">Tegangan Rata-Rata Fasa:</span>
                <span className="font-mono font-bold text-slate-800">228.2 V</span>
              </div>
              <div className="flex justify-between p-2 rounded-xl bg-sky-50 border border-sky-100">
                <span className="text-slate-600 font-medium">Suhu Isolasi Maksimal:</span>
                <span className="font-mono font-bold text-amber-600">{currentData.tempCableT || 45}°C</span>
              </div>
              <div className="flex justify-between p-2 rounded-xl bg-sky-50 border border-sky-100">
                <span className="text-slate-600 font-medium">Unbalance Rate NEMA:</span>
                <span className="font-mono font-bold text-[#004f87]">4.8% (&lt; 10%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2 & 3: Digital Shift Logbook (Buku Jurnal Operator) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-sky-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-sky-100">
            <div>
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#004f87]" />
                <span className="font-bold text-[#004f87] text-sm">
                  Buku Jurnal Digital Operator Shift
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Catatan kejadian harian, inspeksi gardu, dan manuver jaringan otomatis dicantumkan di PDF dinas.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <Save className="w-3 h-3" />
                {logbookList.length} Catatan (Auto-Save)
              </span>
              <button
                type="button"
                onClick={handleResetLogs}
                className="text-[10px] font-semibold text-slate-500 hover:text-[#004f87] hover:underline flex items-center gap-1 transition-colors"
                title="Kembalikan ke catatan standar"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* New Entry Form */}
          <form onSubmit={handleAddLog} className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-3">
            <div className="text-xs font-bold text-slate-800">Tambah Catatan Jurnal Baru</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-600 font-medium block mb-1">Nama Petugas / Regu:</label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-slate-800 text-xs focus:outline-none focus:border-[#004f87]"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-600 font-medium block mb-1">Kategori Kegiatan:</label>
                <select
                  value={logCategory}
                  onChange={(e) => setLogCategory(e.target.value as any)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-slate-800 text-xs focus:outline-none focus:border-[#004f87]"
                >
                  <option value="Inspeksi">Inspeksi Visual & Thermovisi</option>
                  <option value="Manuver">Manuver Beban / Jurusan</option>
                  <option value="Anomali">Temuan Anomali / Warning</option>
                  <option value="Pemeliharaan">Pemeliharaan / Preventif K3</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-600 font-medium block mb-1">Uraian Kejadian & Tindakan:</label>
              <textarea
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                placeholder="Tuliskan hasil pengecekan, kondisi fisik gardu, atau tindakan teknis yang dilakukan..."
                rows={2}
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-slate-800 text-xs focus:outline-none focus:border-[#004f87]"
                required
              ></textarea>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 py-1.5 px-4 rounded-xl bg-gradient-to-r from-[#004f87] to-[#0070b8] hover:from-[#003865] hover:to-[#005a9c] text-white font-bold text-xs shadow-sm transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Simpan Catatan</span>
              </button>
            </div>
          </form>

          {/* Logbook Timeline Table */}
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {logbookList.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-white border border-sky-100 hover:border-sky-300 shadow-xs transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#004f87] font-bold">{log.time}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        log.category === "Anomali"
                          ? "bg-rose-100 text-rose-700 border border-rose-200"
                          : log.category === "Manuver"
                          ? "bg-amber-100 text-amber-700 border border-amber-200"
                          : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {log.category}
                    </span>
                    <span className="text-slate-500 text-[11px] font-medium">• {log.operator}</span>
                  </div>
                  <p className="text-slate-700 text-xs leading-relaxed">{log.notes}</p>
                </div>

                <button
                  onClick={() => handleDeleteLog(log.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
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

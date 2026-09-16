"use client";

import React, { useState } from "react";
import { useTelemetry, AlertItem } from "@/context/TelemetryContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  FileCheck,
  Download,
  Filter,
  Search,
  Clock,
  UserCheck,
  Check,
  Printer,
  Volume2,
  VolumeX,
  BellRing,
} from "lucide-react";

export default function AlertPage() {
  const {
    alerts,
    resolveAlert,
    dismissAlert,
    selectedGardu,
    currentData,
    audioAlarmEnabled,
    toggleAudioAlarm,
    playAlarmSound,
  } = useTelemetry();

  const [filterSeverity, setFilterSeverity] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  // Filtered Alert List
  const filteredAlerts = alerts.filter((item) => {
    const matchesSeverity = filterSeverity === "ALL" || item.severity === filterSeverity;
    const matchesStatus = filterStatus === "ALL" || item.status === filterStatus;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.gardu.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesStatus && matchesSearch;
  });

  const criticalCount = alerts.filter((a) => a.severity === "critical").length;
  const warningCount = alerts.filter((a) => a.severity === "warning").length;
  const resolvedCount = alerts.filter((a) => a.status === "resolved").length;

  // Generator Berita Acara Gangguan K3 PLN
  const generateBeritaAcaraPDF = (alert: AlertItem) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const now = new Date();
    const dateStr = now.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // 1. KOP SURAT BERITA ACARA RESMI
    doc.setFillColor(0, 79, 135);
    doc.rect(0, 0, 210, 26, "F");

    doc.setFillColor(255, 209, 0);
    doc.rect(0, 26, 210, 2, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("PT PLN (PERSERO) UID JAWA TIMUR - UP3 MOJOKERTO", 14, 11);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("DIVISI OPERASI & PEMELIHARAAN SISTEM DISTRIBUSI", 14, 17);
    doc.text("BERITA ACARA ANOMALI & TINDAK LANJUT K3L GARDU PINTAR", 14, 22);

    // 2. NOMOR DOKUMEN & JUDUL
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("BERITA ACARA ANOMALI KELISTRIKAN", 14, 38);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Nomor Dokumen: BA.K3/GAPIN/${alert.id}/${now.getFullYear()}`, 14, 44);
    doc.text(`Tanggal Kejadian: ${dateStr} • Pukul: ${alert.time} WIB`, 14, 49);

    // 3. TABEL DETAIL GARDU & KEJADIAN
    autoTable(doc, {
      startY: 54,
      theme: "grid",
      headStyles: { fillColor: [0, 79, 135], textColor: 255, fontStyle: "bold" },
      head: [["PARAMETER", "RINCIAN HASIL MONITORING TELEMETRI GAPIN"]],
      body: [
        ["Identitas Gardu", `${selectedGardu.name} (${selectedGardu.id})`],
        ["Unit Layanan Pelanggan", selectedGardu.ulp],
        ["Penyulang 20kV", selectedGardu.feeder],
        ["Tingkat Keparahan", alert.severity.toUpperCase()],
        ["Deskripsi Anomali", alert.title],
        ["Uraian Teknis", alert.message],
        [
          "Data Realtime Saat Kejadian",
          `VR=${currentData.vR}V, VS=${currentData.vS}V, VT=${currentData.vT}V | IR=${currentData.iR}A, IS=${currentData.iS}A, IT=${currentData.iT}A | Suhu Maks=${Math.max(currentData.tempCableR, currentData.tempCableS, currentData.tempCableT)}°C`,
        ],
        ["Status Penanganan", alert.status === "resolved" ? "TELAH DIATASI (RESOLVED)" : "DALAM PENANGANAN / INVESTIGASI"],
        ["Catatan Petugas Yantek", alert.assignedTo || "Telah dilakukan inspeksi thermovisi dan penyeimbangan beban fasa."],
      ],
      styles: { fontSize: 8.5, cellPadding: 2.5 },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 150;

    // 4. LEMBAR PENGESAHAN TANDA TANGAN
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Mojokerto, " + dateStr, 140, finalY + 15);
    doc.text("Mengetahui,", 14, finalY + 22);
    doc.text("Dibuat oleh,", 140, finalY + 22);

    doc.setFont("helvetica", "bold");
    doc.text("Supervisor Pemeliharaan & K3", 14, finalY + 27);
    doc.text("Petugas Yantek Pelaksana", 140, finalY + 27);

    doc.setFont("helvetica", "normal");
    doc.text("( ___________________________ )", 14, finalY + 50);
    doc.text("( ___________________________ )", 140, finalY + 50);
    doc.text("NIP. .....................................", 14, finalY + 55);
    doc.text("NIP. .....................................", 140, finalY + 55);

    doc.save(`Berita_Acara_K3_${alert.id}_${selectedGardu.id}.pdf`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#003865] via-[#004f87] to-[#0070b8] text-white shadow-md border-b-2 border-sky-400">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            Keselamatan Kerja (K3) & Penanganan Insiden
          </div>
          <h2 className="text-xl font-black text-white">
            Pusat Peringatan Dini K3 & Berita Acara Anomali
          </h2>
          <p className="text-xs text-sky-100 mt-0.5">
            Logbook investigasi insiden trip, pemantauan thermal overheat, unbalance kawat netral, dan cetak Berita Acara K3 resmi PLN.
          </p>
        </div>

        {/* Quick KPI Stat Badges */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="p-2.5 rounded-xl bg-white/15 border border-sky-300/40 text-center min-w-[70px]">
            <div className="text-[10px] text-sky-100 font-semibold">Total</div>
            <div className="text-base font-black font-mono text-white">{alerts.length}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-500/30 border border-rose-300/50 text-center min-w-[70px]">
            <div className="text-[10px] text-rose-200 font-semibold">Kritis</div>
            <div className="text-base font-black font-mono text-white">{criticalCount}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/30 border border-amber-300/50 text-center min-w-[70px]">
            <div className="text-[10px] text-amber-200 font-semibold">Siaga</div>
            <div className="text-base font-black font-mono text-white">{warningCount}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/30 border border-emerald-300/50 text-center min-w-[70px]">
            <div className="text-[10px] text-emerald-200 font-semibold">Selesai</div>
            <div className="text-base font-black font-mono text-white">{resolvedCount}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-sky-200 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari anomali, nomor alarm, atau uraian..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-sky-50/70 border border-sky-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#004f87]"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto text-xs">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-600 font-medium">Tingkat:</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="py-1 px-2 rounded-lg bg-sky-50 border border-sky-200 text-slate-800 text-xs focus:outline-none"
            >
              <option value="ALL">Semua Tingkat</option>
              <option value="critical">Kritis (Critical)</option>
              <option value="warning">Siaga (Warning)</option>
              <option value="info">Info / Normal</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-600 font-medium">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="py-1 px-2 rounded-lg bg-sky-50 border border-sky-200 text-slate-800 text-xs focus:outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="unresolved">Belum Selesai</option>
              <option value="investigating">Sedang Diinvestigasi</option>
              <option value="resolved">Telah Selesai</option>
            </select>
          </div>

          {/* Audio Alarm Test & Mute Controls */}
          <div className="flex items-center gap-2 pl-2 border-l border-sky-200">
            <button
              type="button"
              onClick={() => playAlarmSound("critical")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold border border-rose-200 text-xs shadow-xs transition-colors"
              title="Bunyikan simulasi sirene bahaya K3 (Web Audio API)"
            >
              <BellRing className="w-3.5 h-3.5 text-rose-600 animate-bounce" />
              <span>Tes Sirene</span>
            </button>

            <button
              type="button"
              onClick={toggleAudioAlarm}
              className={`p-1.5 rounded-xl border text-xs transition-all ${
                audioAlarmEnabled
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100 shadow-xs"
                  : "bg-slate-100 text-slate-500 border-slate-300 hover:bg-slate-200"
              }`}
              title={
                audioAlarmEnabled
                  ? "Sirene Alarm Otomatis AKTIF (Klik untuk membisukan)"
                  : "Sirene Alarm DIBISUKAN / MUTE (Klik untuk mengaktifkan)"
              }
            >
              {audioAlarmEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Alert Cards List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-sky-200 text-slate-500 shadow-sm">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-90" />
            <div className="font-bold text-slate-800">Tidak Ada Anomali yang Sesuai Filter</div>
            <p className="text-xs text-slate-500 mt-1">
              Sistem operasional dalam kondisi aman dan mematuhi ambang batas K3 PLN.
            </p>
          </div>
        ) : (
          filteredAlerts.map((item) => {
            const isCritical = item.severity === "critical";
            const isWarning = item.severity === "warning";
            const isResolved = item.status === "resolved";

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all shadow-xs ${
                  isCritical
                    ? "bg-rose-50/70 border-rose-200"
                    : isWarning
                    ? "bg-amber-50/70 border-amber-200"
                    : "bg-white border-sky-200"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left Info */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-[#004f87] text-xs">
                        {item.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          isCritical
                            ? "bg-rose-100 text-rose-700 border border-rose-300"
                            : isWarning
                            ? "bg-amber-100 text-amber-700 border border-amber-300"
                            : "bg-sky-100 text-sky-700 border border-sky-300"
                        }`}
                      >
                        {item.severity}
                      </span>
                      <span className="text-slate-600 text-xs font-medium">• {item.gardu}</span>
                      <span className="text-slate-500 text-xs">• {item.time} WIB</span>
                      {isResolved && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-300 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          RESOLVED
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-700 leading-relaxed">{item.message}</p>

                    {item.assignedTo && (
                      <div className="text-[11px] text-slate-600 pt-1 flex items-center gap-1.5 font-mono">
                        <UserCheck className="w-3.5 h-3.5 text-[#004f87]" />
                        <span>{item.assignedTo}</span>
                      </div>
                    )}
                  </div>

                  {/* Right Actions: Print BA & Resolve */}
                  <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
                    {/* Print BA Button */}
                    <button
                      onClick={() => generateBeritaAcaraPDF(item)}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-white hover:bg-sky-50 text-[#004f87] text-xs font-bold border border-sky-200 shadow-xs transition-colors"
                      title="Cetak Berita Acara format dinas PLN"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#004f87]" />
                      <span>Cetak Berita Acara</span>
                    </button>

                    {/* Resolve Button */}
                    {!isResolved ? (
                      <button
                        onClick={() => {
                          const note = prompt("Masukkan catatan penanganan teknisi:");
                          resolveAlert(item.id, note || "Telah diinspeksi dan diselesaikan.");
                        }}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                        <span>Selesaikan Anomali</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => dismissAlert(item.id)}
                        className="text-slate-400 hover:text-slate-600 text-xs py-1 transition-colors"
                      >
                        Hapus dari Daftar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}

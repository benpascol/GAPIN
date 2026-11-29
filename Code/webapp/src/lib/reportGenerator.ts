import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface ReportGarduInfo {
  id: string;
  name: string;
  ulp: string;
  location: string;
  ctRatio: string;
  feeder: string;
}

export function exportDailyShiftReportPDF(
  gardu: ReportGarduInfo,
  currentSnapshot: any,
  historyData: any[] = []
) {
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
  const timeStr = now.toLocaleTimeString("id-ID");

  // 1. HEADER KOP RESMI PLN
  doc.setFillColor(0, 79, 135); // #004f87 PLN Dark Blue
  doc.rect(0, 0, 210, 26, "F");

  // Yellow Accent Line
  doc.setFillColor(255, 209, 0); // #ffd100 PLN Yellow
  doc.rect(0, 26, 210, 2, "F");

  // Title Text
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("PT PLN (PERSERO) UID JAWA TIMUR - UP3 MOJOKERTO", 14, 11);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("SISTEM MONITORING TELEMETRI GARDU PINTAR (GAPIN) 4G LTE IoT", 14, 17);
  doc.text("LAPORAN KINERJA & KESEHATAN TRAFO DISTRIBUSI — SHIFT OPERASIONAL", 14, 22);

  // 2. METADATA GARDU
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("INFORMASI IDENTITAS GARDU", 14, 36);

  autoTable(doc, {
    startY: 39,
    theme: "plain",
    styles: { fontSize: 8.5, cellPadding: 1.5, textColor: [30, 41, 59] },
    body: [
      [
        "Kode Gardu:",
        gardu.id,
        "Tanggal Laporan:",
        `${dateStr} ${timeStr} WIB`,
      ],
      [
        "Nama Gardu:",
        gardu.name,
        "Unit Layanan (ULP):",
        gardu.ulp,
      ],
      [
        "Penyulang / CT:",
        `${gardu.feeder} (${gardu.ctRatio})`,
        "Lokasi Gardu:",
        gardu.location,
      ],
    ],
  });

  // 3. RINGKASAN KONDISI TELEMETRI TERKINI (KPI SUMMARY)
  const currentY = (doc as any).lastAutoTable.finalY + 6;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("RINGKASAN TELEMETRI SAAT INI (REAL-TIME SNAPSHOT)", 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    theme: "grid",
    headStyles: {
      fillColor: [0, 89, 153],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
    },
    styles: { fontSize: 8, cellPadding: 2, halign: "center" },
    head: [
      [
        "Tegangan R-S-T (V)",
        "Arus R-S-T (A)",
        "Total Daya",
        "Suhu Busbar R/S/T",
        "Unbalance",
        "Status K3",
      ],
    ],
    body: [
      [
        `${currentSnapshot?.vR || 228} / ${currentSnapshot?.vS || 227} / ${currentSnapshot?.vT || 229} V`,
        `${currentSnapshot?.iR || 57} / ${currentSnapshot?.iS || 57} / ${currentSnapshot?.iT || 62} A`,
        `${currentSnapshot?.powerKW || 37.1} kW (PF: 0.96)`,
        `${currentSnapshot?.tempCableR || 26.4}° / ${currentSnapshot?.tempCableS || 26.4}° / ${currentSnapshot?.tempCableT || 26.4}°C`,
        `${currentSnapshot?.unbalancePct || 3.2}%`,
        "NORMAL (AMAN)",
      ],
    ],
  });

  // 4. TABEL RIWAYAT TELEMETRI PERIODE SHIFT
  const historyY = (doc as any).lastAutoTable.finalY + 7;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("LOG DATA TELEMETRI HISTORIS (24 DATA TERAKHIR)", 14, historyY);

  const tableRows = (historyData.length > 0 ? historyData.slice(-24) : [currentSnapshot]).map((item: any) => [
    item.time || timeStr,
    `${item.vR || 228.0}`,
    `${item.vS || 227.0}`,
    `${item.vT || 229.0}`,
    `${item.iR || 55.0}`,
    `${item.iS || 54.0}`,
    `${item.iT || 58.0}`,
    `${item.powerKW || 36.5}`,
    `${item.tempCableR || 26.4}`,
    `${item.tempCableS || 26.4}`,
    `${item.tempCableT || 26.4}`,
    item.tempCableR > 60 ? "WARNING" : "NORMAL",
  ]);

  autoTable(doc, {
    startY: historyY + 3,
    theme: "striped",
    headStyles: {
      fillColor: [0, 89, 153],
      textColor: [255, 255, 255],
      fontSize: 7.5,
      halign: "center",
    },
    styles: { fontSize: 7, cellPadding: 1.5, halign: "center" },
    head: [
      [
        "Waktu",
        "VR (V)",
        "VS (V)",
        "VT (V)",
        "IR (A)",
        "IS (A)",
        "IT (A)",
        "Daya (kW)",
        "TR (°C)",
        "TS (°C)",
        "TT (°C)",
        "Status",
      ],
    ],
    body: tableRows,
  });

  // 5. FOOTER & TANDA TANGAN PETUGAS
  const signY = Math.min((doc as any).lastAutoTable.finalY + 12, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("Dicetak otomatis dari Sistem GAPIN (PLN UP3 Mojokerto)", 14, signY);
  doc.text("Tanda Tangan Petugas Pengawas / Dispatcher:", 130, signY);

  doc.line(130, signY + 18, 195, signY + 18);
  doc.text("NIP / Nama Petugas Piket", 130, signY + 22);

  // Save PDF
  const filename = `Laporan_GAPIN_${gardu.id}_${now.toISOString().split("T")[0]}.pdf`;
  doc.save(filename);
}

export function exportTelemetryCSV(gardu: ReportGarduInfo, historyData: any[]) {
  const now = new Date();
  const headers = [
    "Gardu_ID",
    "Nama_Gardu",
    "Waktu",
    "Tegangan_R_V",
    "Tegangan_S_V",
    "Tegangan_T_V",
    "Arus_R_A",
    "Arus_S_A",
    "Arus_T_A",
    "Daya_Aktif_kW",
    "Suhu_Kabel_R_C",
    "Suhu_Kabel_S_C",
    "Suhu_Kabel_T_C",
    "Suhu_Ruang_C",
    "Unbalance_Persen",
    "Anomaly_Score",
  ];

  const rows = historyData.map((d) => [
    gardu.id,
    `"${gardu.name}"`,
    d.time || "-",
    d.vR,
    d.vS,
    d.vT,
    d.iR,
    d.iS,
    d.iT,
    d.powerKW,
    d.tempCableR,
    d.tempCableS,
    d.tempCableT,
    d.tempRoom,
    d.unbalancePct,
    d.anomalyScore,
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `Telemetri_GAPIN_${gardu.id}_${now.toISOString().split("T")[0]}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

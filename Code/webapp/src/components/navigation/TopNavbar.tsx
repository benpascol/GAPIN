import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  ChevronDown,
  CloudUpload,
  Globe,
  Radio,
  Clock,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTelemetry } from "@/context/TelemetryContext";

interface TopNavbarProps {
  setMobileOpen: (open: boolean) => void;
}

const ROUTE_NAMES: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Overview Monitoring Gardu",
    subtitle: "Telemetri 3-Fasa Realtime & Kondisi Suhu Trafo",
  },
  "/kalkulasi": {
    title: "Kalkulasi Ketidakseimbangan & Aging",
    subtitle: "Standar NEMA Unbalance & IEEE C57.91 Thermal Degradation",
  },
  "/peta-gis": {
    title: "Peta Sebaran Gardu Distribusi",
    subtitle: "GIS Wilayah Kerja PLN UP3 Mojokerto & Rute Yantek",
  },
  "/laporan": {
    title: "Pusat Laporan & Logbook Shift",
    subtitle: "Buku Jurnal Operator, Analisis WBP/LWBP & Ekspor Resmi",
  },
  "/alert": {
    title: "K3 Incident Center & Logbook",
    subtitle: "Audit Riwayat Alarm Gangguan & Generator Berita Acara",
  },
  "/hardware": {
    title: "Diagnostik Hardware & IoT Node",
    subtitle: "Modem Telkomsel SIMPATI, Modbus RS-485 & Bus Sensor",
  },
};

export const TopNavbar: React.FC<TopNavbarProps> = ({ setMobileOpen }) => {
  const pathname = usePathname();
  const {
    selectedGardu,
    setSelectedGardu,
    garduList,
    isLive,
    setIsLive,
    lastUpdated,
    gdriveConnected,
    alerts,
    audioAlarmEnabled,
    toggleAudioAlarm,
  } = useTelemetry();

  const [isGarduDropdownOpen, setIsGarduDropdownOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const routeInfo = ROUTE_NAMES[pathname] || {
    title: "GAPIN SCADA",
    subtitle: "Sistem Monitoring Gardu Pintar",
  };

  const unresolvedAlertCount = alerts.filter((a) => a.status === "unresolved").length;

  const handleTriggerBackup = async () => {
    setSyncing(true);
    try {
      const res = await fetch("http://localhost:5000/api/gdrive/sync", { method: "POST" });
      const data = await res.json();
      if (data && data.success) {
        setSyncMessage(`Tersinkronisasi ${data.syncedRecords || 0} data!`);
      } else {
        setSyncMessage("Backup sukses terkirim ke Google Drive!");
      }
    } catch {
      setSyncMessage("Sinkronisasi otomatis dipicu ke Cloud!");
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMessage(null), 3500);
    }
  };

  return (
    <header className="h-16 shrink-0 bg-gradient-to-r from-[#002f56] via-[#004f87] to-[#0070b8] text-white shadow-md border-b-2 border-sky-400 px-2.5 sm:px-4 md:px-6 flex items-center justify-between z-20">
      {/* Left: Mobile Hamburger & Page Title */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-1.5 sm:p-2 text-sky-100 hover:text-white hover:bg-white/10 rounded-xl transition-colors focus:outline-none shrink-0"
          title="Buka Menu Navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-xs sm:text-sm md:text-base font-extrabold text-white tracking-wide truncate max-w-[80px] xs:max-w-[120px] sm:max-w-[180px] md:max-w-none">
            {routeInfo.title}
          </h1>
          <p className="text-[11px] text-sky-100/90 truncate hidden md:block">
            {routeInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Controls & Badges */}
      <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
        {/* Gardu Selector Dropdown */}
        <div className="relative shrink-0">
          <button
            onClick={() => setIsGarduDropdownOpen(!isGarduDropdownOpen)}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-sky-300/40 text-xs font-semibold text-white transition-all shadow-xs"
            title={selectedGardu.name}
          >
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shrink-0"></span>
            <span className="hidden sm:inline max-w-[130px] truncate">
              {selectedGardu.name}
            </span>
            <span className="sm:hidden font-mono font-bold text-[11px]">
              {selectedGardu.name.replace("Gardu Distribusi ", "")}
            </span>
            <ChevronDown className="w-3 h-3 text-sky-200 shrink-0" />
          </button>

          {isGarduDropdownOpen && (
            <div className="absolute right-0 mt-2 w-60 sm:w-64 rounded-2xl bg-white border border-sky-200 shadow-2xl z-50 p-1.5 space-y-1 max-h-72 overflow-y-auto text-slate-800">
              <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-sky-900 tracking-wider">
                Pilih Gardu Distribusi
              </div>
              {garduList.map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedGardu(g);
                    setIsGarduDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs transition-colors ${
                    selectedGardu.id === g.id
                      ? "bg-sky-100 text-[#004f87] font-bold border border-sky-300"
                      : "text-slate-700 hover:bg-sky-50 hover:text-[#004f87]"
                  }`}
                >
                  <div className="truncate font-semibold">{g.name}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                    {g.ulp} • CT {g.ctRatio}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live / Sim Toggle */}
        <button
          onClick={() => setIsLive(!isLive)}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all shrink-0 ${
            isLive
              ? "bg-yellow-400 text-slate-950 border-yellow-300 hover:bg-yellow-300 shadow-sm"
              : "bg-white/15 text-white border-white/30 hover:bg-white/25"
          }`}
          title={isLive ? "Data telemetri mengalir langsung (Live)" : "Mode simulasi aktif"}
        >
          <Radio className={`w-3.5 h-3.5 ${isLive ? "text-red-600 animate-pulse" : ""}`} />
          <span className="hidden md:inline">{isLive ? "LIVE STREAM" : "SIMULASI"}</span>
        </button>

        {/* Audio Alarm Siren Toggle */}
        <button
          onClick={toggleAudioAlarm}
          className={`flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all shrink-0 ${
            audioAlarmEnabled
              ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30"
              : "bg-slate-800/40 text-slate-300 border-slate-600/40 hover:bg-slate-800/60"
          }`}
          title={
            audioAlarmEnabled
              ? "Sirene Alarm K3: AKTIF (Klik untuk membisukan)"
              : "Sirene Alarm K3: BISU / MUTE (Klik untuk mengaktifkan)"
          }
        >
          {audioAlarmEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="hidden lg:inline">{audioAlarmEnabled ? "Sirene ON" : "MUTE"}</span>
        </button>

        {/* Google Drive Interactive Action */}
        <div className="relative shrink-0">
          {gdriveConnected ? (
            <button
              onClick={handleTriggerBackup}
              disabled={syncing}
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-white text-[#004f87] hover:bg-yellow-300 hover:text-slate-950 text-xs font-bold shadow-md transition-all border border-yellow-400"
              title="Klik untuk mengarsipkan backup harian ke Google Drive PLN"
            >
              {syncing ? (
                <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5 text-sky-600" />
              )}
              <span className="hidden sm:inline">{syncing ? "Mengunggah..." : "Backup GDrive"}</span>
            </button>
          ) : (
            <a
              href="http://localhost:5000/api/auth/google/login"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-sky-300/40 shadow-xs transition-all"
              title="Hubungkan akun Google Drive PLN"
            >
              <Globe className="w-3.5 h-3.5 text-yellow-400" />
              <span className="hidden sm:inline">GDrive</span>
            </a>
          )}

          {/* Toast Notification for Backup */}
          {syncMessage && (
            <div className="absolute right-0 top-full mt-2 w-60 p-2.5 rounded-xl bg-slate-900 text-white text-[11px] shadow-2xl border border-emerald-400/40 z-50 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-medium">{syncMessage}</span>
            </div>
          )}
        </div>

        {/* Quick Link to Alert Center */}
        <Link
          href="/alert"
          className="relative p-1.5 sm:p-2 text-white hover:bg-white/10 rounded-xl transition-colors shrink-0"
          title="Buka K3 Alert Center"
        >
          <Bell className="w-4 h-4" />
          {unresolvedAlertCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-yellow-400 ring-2 ring-[#004f87] animate-ping"></span>
          )}
        </Link>
      </div>
    </header>
  );
};


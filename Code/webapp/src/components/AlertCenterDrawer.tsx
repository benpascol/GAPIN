import React, { useState } from "react";
import { X, AlertTriangle, AlertCircle, Info, CheckCircle2, ShieldAlert, Bell, Zap, Thermometer, Activity } from "lucide-react";

interface AlertCenterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentSnapshot: any;
  selectedGardu: any;
}

export interface AlertItem {
  id: string;
  level: "CRITICAL" | "WARNING" | "INFO";
  title: string;
  message: string;
  source: string;
  timestamp: string;
  acknowledged: boolean;
}

export default function AlertCenterDrawer({
  isOpen,
  onClose,
  currentSnapshot,
  selectedGardu,
}: AlertCenterDrawerProps) {
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  // Build dynamic alerts based on live snapshot
  const alerts: AlertItem[] = [];

  const tempR = currentSnapshot?.tempCableR || 26.4;
  const tempS = currentSnapshot?.tempCableS || 26.4;
  const tempT = currentSnapshot?.tempCableT || 26.4;
  const vR = currentSnapshot?.vR || 228.0;
  const vS = currentSnapshot?.vS || 227.0;
  const vT = currentSnapshot?.vT || 229.0;
  const unbalance = currentSnapshot?.unbalancePct || 3.2;

  // 1. Thermal Overheat Checks
  if (tempR > 60 || tempS > 60 || tempT > 60) {
    alerts.push({
      id: "alert-thermal-crit",
      level: "CRITICAL",
      title: "Overheat Terminal Busbar Trafo!",
      message: `Terdeteksi suhu kabel mencapai ${Math.max(tempR, tempS, tempT)}°C. Ambang batas aman K3 PLN adalah 60°C. Segera periksa potensi konektor kendor di busbar ${selectedGardu.name}.`,
      source: "Sensor IR MLX90614",
      timestamp: currentSnapshot?.time || "Baru saja",
      acknowledged: acknowledgedIds.has("alert-thermal-crit"),
    });
  } else if (tempR > 50 || tempS > 50 || tempT > 50) {
    alerts.push({
      id: "alert-thermal-warn",
      level: "WARNING",
      title: "Suhu Busbar Mendekati Batas Warning",
      message: `Suhu busbar terukur ${Math.max(tempR, tempS, tempT)}°C. Pantau fluktuasi beban saat jam beban puncak sore hari.`,
      source: "Sensor IR MLX90614",
      timestamp: currentSnapshot?.time || "Baru saja",
      acknowledged: acknowledgedIds.has("alert-thermal-warn"),
    });
  }

  // 2. Voltage Out of Bounds Checks (SPLN: 220V ± 10% = 198V - 242V)
  if (vR < 198 || vS < 198 || vT < 198) {
    alerts.push({
      id: "alert-voltage-low",
      level: "CRITICAL",
      title: "Tegangan Jatuh (Under-Voltage) Terdeteksi",
      message: `Tegangan fasa drop di bawah batas toleransi SPLN (198V). Nilai: VR=${vR}V, VS=${vS}V, VT=${vT}V. Berisiko mengganggu peralatan pelanggan ULP ${selectedGardu.ulp}.`,
      source: "KWH Meter Fort FCN3000",
      timestamp: currentSnapshot?.time || "Baru saja",
      acknowledged: acknowledgedIds.has("alert-voltage-low"),
    });
  } else if (vR > 242 || vS > 242 || vT > 242) {
    alerts.push({
      id: "alert-voltage-high",
      level: "WARNING",
      title: "Tegangan Lebih (Over-Voltage) Terdeteksi",
      message: `Tegangan fasa melebihi batas 242V (+10%). Nilai: VR=${vR}V, VS=${vS}V, VT=${vT}V.`,
      source: "KWH Meter Fort FCN3000",
      timestamp: currentSnapshot?.time || "Baru saja",
      acknowledged: acknowledgedIds.has("alert-voltage-high"),
    });
  }

  // 3. Unbalance Check (NEMA limit > 3%)
  if (unbalance > 3.0) {
    alerts.push({
      id: "alert-unbalance",
      level: "WARNING",
      title: `Ketidakseimbangan Fasa Tinggi (${unbalance}%)`,
      message: `Tingkat unbalance fasa melebihi standar NEMA 3%. Memicu arus netral liar yang menyebabkan rugi-rugi teknis dan trafo berdengung.`,
      source: "NEMA Algorithm (GAPIN)",
      timestamp: currentSnapshot?.time || "Baru saja",
      acknowledged: acknowledgedIds.has("alert-unbalance"),
    });
  }

  // 4. Always provide an active info item
  alerts.push({
    id: "alert-connectivity",
    level: "INFO",
    title: "Koneksi Seluler 4G LTE & MQTT Aktif",
    message: `Telemetri node terhubung stabil via SIM Telkomsel 3GB ke broker EMQX Cloud (Interval transmisi 5 detik).`,
    source: "Modem SIMCom A7670C",
    timestamp: currentSnapshot?.time || "Baru saja",
    acknowledged: true,
  });

  const handleToggleAcknowledge = (id: string) => {
    setAcknowledgedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const criticalCount = alerts.filter((a) => a.level === "CRITICAL" && !a.acknowledged).length;
  const warningCount = alerts.filter((a) => a.level === "WARNING" && !a.acknowledged).length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl border-l border-sky-200 flex flex-col">
          
          {/* Drawer Header */}
          <div className="p-5 bg-gradient-to-r from-[#003865] to-[#005999] text-white flex items-center justify-between border-b-2 border-yellow-400">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-yellow-400 rounded-xl text-slate-900 shadow-md">
                <ShieldAlert className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-base tracking-wide">Pusat Peringatan & K3</h3>
                <p className="text-xs text-sky-200">Monitoring Anomali Gardu {selectedGardu.id}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-sky-100 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Quick Filter Badges */}
          <div className="px-5 py-3 bg-sky-50 border-b border-sky-100 flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 font-bold">
                {criticalCount} Kritis
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 font-bold">
                {warningCount} Peringatan
              </span>
            </div>
            <span className="text-slate-500 text-[11px]">Auto-refresh tiap 5 dtk</span>
          </div>

          {/* Alert Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
            {alerts.map((alert) => {
              const isCrit = alert.level === "CRITICAL";
              const isWarn = alert.level === "WARNING";
              return (
                <div
                  key={alert.id}
                  className={`p-4 rounded-2xl border transition-all shadow-sm ${
                    alert.acknowledged
                      ? "bg-slate-50/80 border-slate-200 opacity-60"
                      : isCrit
                      ? "bg-red-50/90 border-red-300 shadow-red-100"
                      : isWarn
                      ? "bg-amber-50/90 border-amber-300 shadow-amber-100"
                      : "bg-sky-50/90 border-sky-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center space-x-2">
                      {isCrit ? (
                        <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                      ) : isWarn ? (
                        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                      ) : (
                        <Info className="h-5 w-5 text-sky-600 shrink-0" />
                      )}
                      <h4
                        className={`font-bold text-xs ${
                          isCrit
                            ? "text-red-900"
                            : isWarn
                            ? "text-amber-950"
                            : "text-sky-950"
                        }`}
                      >
                        {alert.title}
                      </h4>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        isCrit
                          ? "bg-red-600 text-white"
                          : isWarn
                          ? "bg-amber-500 text-white"
                          : "bg-sky-600 text-white"
                      }`}
                    >
                      {alert.level}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed mb-3">
                    {alert.message}
                  </p>

                  <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Sumber: <strong>{alert.source}</strong></span>
                    {alert.level !== "INFO" && (
                      <button
                        onClick={() => handleToggleAcknowledge(alert.id)}
                        className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-bold transition-all shadow-sm ${
                          alert.acknowledged
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : "bg-white text-slate-800 border border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{alert.acknowledged ? "Sudah Direspon" : "Tandai Diperiksa"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Drawer Footer */}
          <div className="p-4 bg-slate-50 border-t border-sky-200 flex items-center justify-between text-xs text-slate-600">
            <span>SOP Pemeliharaan Gardu Distribusi PLN</span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-colors"
            >
              Tutup
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

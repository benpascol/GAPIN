"use client";
import React, { useEffect, useRef } from "react";
import { X, MapPin, Zap, Radio, ShieldCheck, ExternalLink, Navigation } from "lucide-react";
import "leaflet/dist/leaflet.css";

interface GarduMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGardu: any;
  currentSnapshot: any;
}

export default function GarduMapModal({
  isOpen,
  onClose,
  selectedGardu,
  currentSnapshot,
}: GarduMapModalProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    // Dynamically import leaflet to prevent SSR window issues
    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // If map instance exists, clean it up first
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Coordinate for Gardu MJK-001 (Jl. Gajah Mada, Mojokerto Kota)
      const lat = -7.4722;
      const lng = 112.4385;

      const map = L.map(mapContainerRef.current, {
        center: [lat, lng],
        zoom: 16,
        zoomControl: true,
      });
      mapInstanceRef.current = map;

      // OpenStreetMap Tiles (100% Free, No API key needed)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Custom Corporate PLN Lightning Marker
      const customIcon = L.divIcon({
        className: "custom-pln-map-pin",
        html: `
          <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; inset: 0; background: #ffd100; border: 3px solid #005999; border-radius: 50%; box-shadow: 0 4px 15px rgba(0,89,153,0.4); animation: pulse 2s infinite;"></div>
            <span style="font-size: 22px; position: relative; z-index: 10;">⚡</span>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
      });

      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; min-width: 220px; padding: 2px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; border-bottom: 2px solid #005999; padding-bottom: 4px;">
            <strong style="color: #003865; font-size: 13px;">${selectedGardu.id}</strong>
            <span style="background: #10b981; color: white; padding: 2px 6px; border-radius: 12px; font-size: 10px; font-weight: bold;">LIVE</span>
          </div>
          <div style="font-size: 11px; color: #334155; line-height: 1.5; margin-bottom: 8px;">
            <div><strong>Nama:</strong> ${selectedGardu.name}</div>
            <div><strong>ULP:</strong> ${selectedGardu.ulp}</div>
            <div><strong>Lokasi:</strong> ${selectedGardu.location}</div>
            <div><strong>Penyulang:</strong> ${selectedGardu.feeder} (${selectedGardu.ctRatio})</div>
          </div>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 6px; border-radius: 6px; font-size: 11px; color: #166534;">
            <div>⚡ Tegangan R-S-T: <strong>${currentSnapshot?.vR || 228} / ${currentSnapshot?.vS || 227} / ${currentSnapshot?.vT || 229} V</strong></div>
            <div>🌡️ Suhu Busbar: <strong>${currentSnapshot?.tempCableR || 26.4}°C</strong></div>
            <div>📶 Sinyal 4G: <strong>CSQ 31/31 (-51 dBm)</strong></div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml).openPopup();

      // Invalidate size after modal transition completes
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 300);
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen, selectedGardu, currentSnapshot]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl shadow-2xl border-2 border-sky-300 w-full max-w-4xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in duration-200">
        
        {/* Header Bar */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#003865] via-[#004f87] to-[#0070b8] text-white flex items-center justify-between border-b-2 border-yellow-400">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-400 text-slate-900 rounded-xl shadow-md">
              <MapPin className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-wide">
                Peta GIS Sebaran Gardu Distribusi
              </h3>
              <p className="text-xs text-sky-200">
                PT PLN (Persero) UP3 Mojokerto — Titik Monitoring IoT Aktif
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-sky-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Map Container */}
        <div className="relative w-full h-[400px] sm:h-[460px] bg-slate-100">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Floating Gardu Status Card */}
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-sky-200 z-[1000] text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-sky-950 flex items-center gap-1.5">
                <Navigation className="h-4 w-4 text-sky-600" />
                {selectedGardu.name}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                GARDU UTAMA (G01)
              </span>
            </div>
            <p className="text-slate-600 mb-2">{selectedGardu.location}</p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-sky-100 text-[11px]">
              <div>
                <span className="text-slate-500 block">Koordinat GPS:</span>
                <span className="font-mono font-bold text-slate-800">-7.4722, 112.4385</span>
              </div>
              <div>
                <span className="text-slate-500 block">Penyulang 20kV:</span>
                <span className="font-bold text-sky-800">{selectedGardu.feeder}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-sky-50 border-t border-sky-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600 gap-2">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Pinpoint aktif: <strong>GARDU-MJK-001 (Mojokerto Kota)</strong>. Lokasi gardu ULP lainnya akan disinkronkan bertahap.</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-sm"
          >
            Tutup Peta
          </button>
        </div>

      </div>
    </div>
  );
}

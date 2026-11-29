"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { useTelemetry } from "@/context/TelemetryContext";
import {
  MapPin,
  Navigation,
  ExternalLink,
  Zap,
  Activity,
  Radio,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from "lucide-react";
import "leaflet/dist/leaflet.css";

interface GarduGeoItem {
  id: string;
  name: string;
  ulp: string;
  feeder: string;
  ctRatio: string;
  lat: number;
  lng: number;
  capacityKVA: number;
  status: "NORMAL" | "WARNING" | "CRITICAL";
  loadPct: number;
  tempC: number;
}

const GARDU_GEO_DATA: GarduGeoItem[] = [
  {
    id: "GARDU-MJK-001",
    name: "Gardu Distribusi MJK-001",
    ulp: "ULP Mojokerto Kota",
    feeder: "Penyulang Benteng 20kV",
    ctRatio: "200/5A",
    lat: -7.4722,
    lng: 112.4385,
    capacityKVA: 100,
    status: "NORMAL",
    loadPct: 64.5,
    tempC: 44.2,
  },
  {
    id: "GARDU-MJS-002",
    name: "Gardu Distribusi MJS-002",
    ulp: "ULP Mojosari",
    feeder: "Penyulang Ngoro Industri 20kV",
    ctRatio: "400/5A",
    lat: -7.534,
    lng: 112.576,
    capacityKVA: 250,
    status: "WARNING",
    loadPct: 82.1,
    tempC: 58.6,
  },
  {
    id: "GARDU-PCT-003",
    name: "Gardu Distribusi PCT-003",
    ulp: "ULP Pacet",
    feeder: "Penyulang Claket 20kV",
    ctRatio: "200/5A",
    lat: -7.671,
    lng: 112.541,
    capacityKVA: 100,
    status: "NORMAL",
    loadPct: 48.2,
    tempC: 38.4,
  },
  {
    id: "GARDU-MJG-004",
    name: "Gardu Distribusi MJG-004",
    ulp: "ULP Mojoagung",
    feeder: "Penyulang Gambiran 20kV",
    ctRatio: "250/5A",
    lat: -7.573,
    lng: 112.348,
    capacityKVA: 160,
    status: "NORMAL",
    loadPct: 56.7,
    tempC: 41.5,
  },
  {
    id: "GARDU-JBG-005",
    name: "Gardu Distribusi JBG-005",
    ulp: "ULP Jombang",
    feeder: "Penyulang Ringin Anom 20kV",
    ctRatio: "300/5A",
    lat: -7.546,
    lng: 112.233,
    capacityKVA: 200,
    status: "CRITICAL",
    loadPct: 91.4,
    tempC: 72.8,
  },
  {
    id: "GARDU-NGR-006",
    name: "Gardu Distribusi NGR-006",
    ulp: "ULP Ngoro (Jombang)",
    feeder: "Penyulang Pulorejo 20kV",
    ctRatio: "250/5A",
    lat: -7.683,
    lng: 112.274,
    capacityKVA: 160,
    status: "NORMAL",
    loadPct: 52.0,
    tempC: 39.1,
  },
  {
    id: "GARDU-PLS-007",
    name: "Gardu Distribusi PLS-007",
    ulp: "ULP Ploso",
    feeder: "Penyulang Ploso 20kV",
    ctRatio: "400/5A",
    lat: -7.458,
    lng: 112.238,
    capacityKVA: 250,
    status: "NORMAL",
    loadPct: 61.2,
    tempC: 43.5,
  },
  {
    id: "GARDU-KTS-008",
    name: "Gardu Distribusi KTS-008",
    ulp: "ULP Kertosono",
    feeder: "Penyulang Kertosono Kota 20kV",
    ctRatio: "300/5A",
    lat: -7.592,
    lng: 112.098,
    capacityKVA: 200,
    status: "WARNING",
    loadPct: 78.5,
    tempC: 54.0,
  },
  {
    id: "GARDU-NGJ-009",
    name: "Gardu Distribusi NGJ-009",
    ulp: "ULP Nganjuk",
    feeder: "Penyulang Anjuk Ladang 20kV",
    ctRatio: "250/5A",
    lat: -7.604,
    lng: 111.902,
    capacityKVA: 160,
    status: "NORMAL",
    loadPct: 45.8,
    tempC: 36.9,
  },
  {
    id: "GARDU-WRJ-010",
    name: "Gardu Distribusi WRJ-010",
    ulp: "ULP Warujayeng",
    feeder: "Penyulang Tanjunganom 20kV",
    ctRatio: "200/5A",
    lat: -7.662,
    lng: 111.998,
    capacityKVA: 100,
    status: "NORMAL",
    loadPct: 59.3,
    tempC: 42.1,
  },
];

export default function PetaGisPage() {
  const { selectedGardu, setSelectedGardu, currentData } = useTelemetry();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});

  const [activeGeoGardu, setActiveGeoGardu] = useState<GarduGeoItem>(GARDU_GEO_DATA[0]);
  const [filterUlp, setFilterUlp] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Dynamically attach live telemetry to active gardu (GARDU-MJK-001)
  const garduListWithLive = useMemo(() => {
    const liveTemp = Math.max(
      currentData?.tempCableR !== undefined ? Number(currentData.tempCableR) : 28.0,
      currentData?.tempCableS !== undefined ? Number(currentData.tempCableS) : 28.0,
      currentData?.tempCableT !== undefined ? Number(currentData.tempCableT) : 28.0
    );
    const livePower = Number(currentData?.powerKW ?? 0.0);
    const liveLoadPct = Math.min(100, +((livePower / (100 * 0.96)) * 100).toFixed(1));

    return GARDU_GEO_DATA.map((g) => {
      if (g.id === "GARDU-MJK-001") {
        return {
          ...g,
          tempC: +liveTemp.toFixed(1),
          loadPct: liveLoadPct,
          status: (liveTemp >= 70 ? "CRITICAL" : liveTemp >= 55 ? "WARNING" : "NORMAL") as "NORMAL" | "WARNING" | "CRITICAL",
        };
      }
      return g;
    });
  }, [currentData]);

  // Filtered List
  const filteredGardu = useMemo(() => {
    return garduListWithLive.filter((g) => {
      const matchesUlp = filterUlp === "ALL" || g.ulp.toLowerCase().includes(filterUlp.toLowerCase());
      const matchesSearch =
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.ulp.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.feeder.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesUlp && matchesSearch;
    });
  }, [garduListWithLive, filterUlp, searchQuery]);

  // Initialize Fullscreen Leaflet Map
  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [activeGeoGardu.lat, activeGeoGardu.lng],
        zoom: 12,
        zoomControl: true,
      });
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Add Markers for all gardu with live status
      markersRef.current = {};
      garduListWithLive.forEach((g) => {
        const pinColor =
          g.status === "CRITICAL"
            ? "#f43f5e" // rose-500
            : g.status === "WARNING"
            ? "#f59e0b" // amber-500
            : "#10b981"; // emerald-500

        const customIcon = L.divIcon({
          className: "custom-pln-map-pin",
          html: `
            <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
              <div style="position: absolute; inset: 0; background: ${pinColor}; border: 2.5px solid #ffffff; border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.5);"></div>
              <span style="font-size: 16px; position: relative; z-index: 10; color: white; font-weight: bold;">⚡</span>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
          popupAnchor: [0, -18],
        });

        const marker = L.marker([g.lat, g.lng], { icon: customIcon }).addTo(map);

        marker.on("click", () => {
          setActiveGeoGardu(g);
        });

        marker.bindPopup(`
          <div style="font-family: sans-serif; min-width: 180px; padding: 4px;">
            <div style="font-weight: 800; font-size: 13px; color: #0f172a;">${g.name}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${g.ulp} • ${g.feeder}</div>
            <div style="margin-top: 8px; display: flex; justify-content: space-between; font-size: 11px;">
              <span>Beban Trafo:</span>
              <strong style="color: ${pinColor};">${g.loadPct}%</strong>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 11px;">
              <span>Suhu Isolasi:</span>
              <strong>${g.tempC}°C</strong>
            </div>
            ${g.id === selectedGardu.id ? '<div style="margin-top: 4px; font-size: 10px; color: #0284c7; font-weight: bold;">● GARDU AKTIF TERPILIH</div>' : ''}
          </div>
        `);

        markersRef.current[g.id] = marker;
      });
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Zoom to selected gardu
  const handleSelectGardu = (g: GarduGeoItem) => {
    setActiveGeoGardu(g);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([g.lat, g.lng], 16, { duration: 1.5 });
      const marker = markersRef.current[g.id];
      if (marker) {
        marker.openPopup();
      }
    }
  };

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeGeoGardu.lat},${activeGeoGardu.lng}`;

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-100px)] min-h-[600px]">
      {/* Left Column: Gardu Directory & Filters */}
      <div className="w-full lg:w-80 flex flex-col bg-white border border-sky-200 rounded-2xl shadow-sm overflow-hidden shrink-0">
        {/* Header & Search */}
        <div className="p-4 border-b border-sky-100 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#004f87] font-extrabold text-sm">
              <MapPin className="w-4 h-4 text-red-600" />
              <span>Direktori Gardu GIS</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-[#004f87] border border-sky-200">
              {filteredGardu.length} Gardu
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari gardu atau ULP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-sky-50/70 border border-sky-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#004f87]"
            />
          </div>

          {/* ULP Filter */}
          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={filterUlp}
              onChange={(e) => setFilterUlp(e.target.value)}
              className="w-full py-1 px-2 rounded-lg bg-sky-50 border border-sky-200 text-slate-800 text-xs focus:outline-none"
            >
              <option value="ALL">Semua ULP (UP3 Mojokerto)</option>
              <option value="Mojokerto">ULP Mojokerto Kota</option>
              <option value="Mojosari">ULP Mojosari</option>
              <option value="Pacet">ULP Pacet</option>
              <option value="Jombang">ULP Jombang</option>
              <option value="Nganjuk">ULP Nganjuk</option>
            </select>
          </div>
        </div>

        {/* Scrollable Gardu List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 divide-y divide-sky-100/60">
          {filteredGardu.map((g) => {
            const isSelected = activeGeoGardu.id === g.id;
            return (
              <button
                key={g.id}
                onClick={() => handleSelectGardu(g)}
                className={`w-full text-left p-2.5 rounded-xl transition-all ${
                  isSelected
                    ? "bg-sky-100 border border-sky-300 shadow-xs"
                    : "hover:bg-sky-50/80 border border-transparent"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-bold text-xs truncate ${isSelected ? "text-[#004f87]" : "text-slate-800"}`}>
                    {g.name}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      g.status === "CRITICAL"
                        ? "bg-rose-500"
                        : g.status === "WARNING"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />
                </div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">{g.ulp}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-600 mt-2">
                  <span>Beban: <strong className="text-slate-900">{g.loadPct}%</strong></span>
                  <span>Suhu: <strong className="text-slate-900">{g.tempC}°C</strong></span>
                  <span>{g.capacityKVA} kVA</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center/Right Column: Interactive Map + Selected Overlay */}
      <div className="flex-1 flex flex-col rounded-2xl overflow-hidden border border-sky-200 shadow-md relative">
        {/* Leaflet Map Container */}
        <div ref={mapContainerRef} className="w-full h-full min-h-[400px] z-10" />

        {/* Floating Quick Action Overlay for Active Gardu */}
        <div className="absolute top-4 right-4 z-20 max-w-sm w-full bg-white/95 border border-sky-200 rounded-2xl shadow-xl p-4 backdrop-blur-xl text-slate-800">
          <div className="flex items-center justify-between pb-2 border-b border-sky-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#004f87] animate-pulse"></span>
              <span className="font-extrabold text-xs text-slate-900 truncate">
                {activeGeoGardu.name}
              </span>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                activeGeoGardu.status === "CRITICAL"
                  ? "bg-rose-100 text-rose-700 border border-rose-300"
                  : activeGeoGardu.status === "WARNING"
                  ? "bg-amber-100 text-amber-700 border border-amber-300"
                  : "bg-emerald-100 text-emerald-700 border border-emerald-300"
              }`}
            >
              {activeGeoGardu.status}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 my-3 text-center text-xs">
            <div className="p-2 rounded-xl bg-sky-50 border border-sky-100">
              <div className="text-[10px] text-slate-500 font-medium">Beban</div>
              <div className="font-bold text-[#004f87] mt-0.5">{activeGeoGardu.loadPct}%</div>
            </div>
            <div className="p-2 rounded-xl bg-sky-50 border border-sky-100">
              <div className="text-[10px] text-slate-500 font-medium">Suhu Trafo</div>
              <div className="font-bold text-amber-600 mt-0.5">{activeGeoGardu.tempC}°C</div>
            </div>
            <div className="p-2 rounded-xl bg-sky-50 border border-sky-100">
              <div className="text-[10px] text-slate-500 font-medium">Kapasitas</div>
              <div className="font-bold text-slate-800 mt-0.5">{activeGeoGardu.capacityKVA} kVA</div>
            </div>
          </div>

          <div className="text-[11px] text-slate-600 space-y-1 mb-3">
            <div><strong>Penyulang:</strong> {activeGeoGardu.feeder}</div>
            <div><strong>Koordinat:</strong> {activeGeoGardu.lat.toFixed(4)}, {activeGeoGardu.lng.toFixed(4)}</div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-[#004f87] to-[#0070b8] hover:from-[#003865] hover:to-[#005a9c] text-white text-xs font-bold transition-all shadow-md shadow-sky-900/20"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Rute Google Maps Petugas</span>
            </a>

            {activeGeoGardu.id !== selectedGardu.id ? (
              <button
                onClick={() => {
                  setSelectedGardu({
                    id: activeGeoGardu.id,
                    name: activeGeoGardu.name,
                    ulp: activeGeoGardu.ulp,
                    location: `${activeGeoGardu.lat.toFixed(4)}, ${activeGeoGardu.lng.toFixed(4)}`,
                    ctRatio: activeGeoGardu.ctRatio,
                    feeder: activeGeoGardu.feeder,
                    trafoKva: activeGeoGardu.capacityKVA,
                  });
                }}
                className="py-2 px-3 rounded-xl bg-white hover:bg-sky-50 text-[#004f87] text-xs font-bold border border-sky-300 transition-all shadow-xs shrink-0 flex items-center gap-1.5"
                title="Pilih gardu ini sebagai gardu aktif"
              >
                <Zap className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                <span>Pilih Gardu</span>
              </button>
            ) : (
              <span className="py-2 px-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-300 shrink-0 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Aktif</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

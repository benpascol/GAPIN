export const generateTimeSeriesData = () => {
  const data = [];
  const now = new Date();
  for (let i = 24; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const timeStr = time.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    
    // Add realistic 3-phase & thermal variations
    const baseV = 228.5 + Math.sin(i * 0.4) * 3.5;
    const baseI = 45 + Math.cos(i * 0.3) * 14;
    const baseTRoom = 31.5 + Math.sin(i * 0.2) * 1.8;
    const baseTR = 41.2 + (baseI * 0.15) + (Math.random() * 1.5 - 0.75);
    const baseTS = 40.5 + (baseI * 0.14) + (Math.random() * 1.5 - 0.75);
    const baseTT = 43.1 + (baseI * 0.16) + (Math.random() * 1.5 - 0.75);
    
    data.push({
      time: timeStr,
      vR: +(baseV + (Math.random() * 2 - 1)).toFixed(1),
      vS: +(baseV - 1.2 + (Math.random() * 2 - 1)).toFixed(1),
      vT: +(baseV + 0.8 + (Math.random() * 2 - 1)).toFixed(1),
      iR: +(baseI + (Math.random() * 4 - 2)).toFixed(1),
      iS: +(baseI - 3.5 + (Math.random() * 4 - 2)).toFixed(1),
      iT: +(baseI + 2.1 + (Math.random() * 4 - 2)).toFixed(1),
      tempRoom: +(baseTRoom).toFixed(1),
      tempCableR: +(baseTR).toFixed(1),
      tempCableS: +(baseTS).toFixed(1),
      tempCableT: +(baseTT).toFixed(1),
      powerKW: +((baseV * baseI * 3 * 0.95) / 1000).toFixed(2),
      unbalancePct: +(3.2 + Math.random() * 2.1).toFixed(1),
      anomalyScore: +(0.08 + Math.random() * 0.07).toFixed(2)
    });
  }
  return data;
};

export const GARDU_LIST = [
  {
    id: "GARDU-MJK-001",
    name: "Gardu Distribusi MJK-001",
    ulp: "ULP Mojokerto Kota",
    location: "Jl. Gajah Mada, Kota Mojokerto",
    ctRatio: "200/5A",
    feeder: "Penyulang Benteng 20kV"
  },
  {
    id: "GARDU-MJS-002",
    name: "Gardu Distribusi MJS-002",
    ulp: "ULP Mojosari",
    location: "Kawasan Industri Ngoro, Kab. Mojokerto",
    ctRatio: "400/5A",
    feeder: "Penyulang Ngoro Industri 20kV"
  },
  {
    id: "GARDU-PCT-003",
    name: "Gardu Distribusi PCT-003",
    ulp: "ULP Pacet",
    location: "Kawasan Wisata Pacet, Kab. Mojokerto",
    ctRatio: "200/5A",
    feeder: "Penyulang Claket 20kV"
  },
  {
    id: "GARDU-MJG-004",
    name: "Gardu Distribusi MJG-004",
    ulp: "ULP Mojoagung",
    location: "Jl. Raya Surabaya-Madiun, Mojoagung, Jombang",
    ctRatio: "250/5A",
    feeder: "Penyulang Gambiran 20kV"
  },
  {
    id: "GARDU-JBG-005",
    name: "Gardu Distribusi JBG-005",
    ulp: "ULP Jombang",
    location: "Jl. KH. Wahid Hasyim, Kab. Jombang",
    ctRatio: "300/5A",
    feeder: "Penyulang Ringin Anom 20kV"
  },
  {
    id: "GARDU-NGR-006",
    name: "Gardu Distribusi NGR-006",
    ulp: "ULP Ngoro (Jombang)",
    location: "Kawasan Pasar Ngoro, Kab. Jombang",
    ctRatio: "250/5A",
    feeder: "Penyulang Pulorejo 20kV"
  },
  {
    id: "GARDU-PLS-007",
    name: "Gardu Distribusi PLS-007",
    ulp: "ULP Ploso",
    location: "Kawasan Industri Ploso Utara, Kab. Jombang",
    ctRatio: "400/5A",
    feeder: "Penyulang Ploso 20kV"
  },
  {
    id: "GARDU-KTS-008",
    name: "Gardu Distribusi KTS-008",
    ulp: "ULP Kertosono",
    location: "Kawasan Stasiun Kertosono, Kab. Nganjuk",
    ctRatio: "300/5A",
    feeder: "Penyulang Kertosono Kota 20kV"
  },
  {
    id: "GARDU-NGJ-009",
    name: "Gardu Distribusi NGJ-009",
    ulp: "ULP Nganjuk",
    location: "Jl. A. Yani, Kab. Nganjuk",
    ctRatio: "250/5A",
    feeder: "Penyulang Anjuk Ladang 20kV"
  },
  {
    id: "GARDU-WRJ-010",
    name: "Gardu Distribusi WRJ-010",
    ulp: "ULP Warujayeng",
    location: "Pasar Warujayeng, Tanjunganom, Kab. Nganjuk",
    ctRatio: "200/5A",
    feeder: "Penyulang Tanjunganom 20kV"
  }
];

export interface MqttPayload {
  id?: string;
  ts?: number;
  vr?: number;
  vs?: number;
  vt?: number;
  ir?: number;
  is?: number;
  it?: number;
  tr?: number;
  ts_t?: number;
  tt?: number;
  p?: number;
  f?: number;
  st?: number;
  csq?: number;
  kb?: number;
  amb?: number;
  rtc?: number; // 1 = RTC DS3231 Synced & Valid, 0 = Uncalibrated / Battery Warn
  mb?: number;  // Modbus error code (0 = success, 0xE2 = timeout, 0xE0 = invalid slave)
}

export function mapMqttPayloadToSnapshot(payload: MqttPayload) {
  const date = payload.ts ? new Date(payload.ts * 1000) : new Date();
  const timeStr = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const vR = payload.vr !== undefined ? Number(payload.vr) : 0.0;
  const vS = payload.vs !== undefined ? Number(payload.vs) : 0.0;
  const vT = payload.vt !== undefined ? Number(payload.vt) : 0.0;
  const iR = payload.ir !== undefined ? Number(payload.ir) : 0.0;
  const iS = payload.is !== undefined ? Number(payload.is) : 0.0;
  const iT = payload.it !== undefined ? Number(payload.it) : 0.0;

  const getTemp = (val: any, fallback: number = 28.0) => {
    if (val === undefined || val === null) return fallback;
    const n = Number(val);
    return isNaN(n) || n <= 0 ? fallback : n;
  };

  const tempCableR = getTemp(payload.tr, 28.0);
  const tempCableS = getTemp(payload.ts_t, 28.0);
  const tempCableT = getTemp(payload.tt, 28.0);
  const tempRoom = getTemp(payload.amb, 27.0);

  const avgI = (iR + iS + iT) / 3;
  const maxIDiff = Math.max(Math.abs(iR - avgI), Math.abs(iS - avgI), Math.abs(iT - avgI));
  const unbalancePct = avgI > 0 ? +((maxIDiff / avgI) * 100).toFixed(1) : 0;

  const modbusCode = payload.mb !== undefined ? Number(payload.mb) : 0;
  let modbusText = "ONLINE (0x00 OK)";
  let modbusHealthy = true;
  if (modbusCode === 0xE2 || modbusCode === 226) {
    modbusText = "TIMEOUT (0xE2 Kabel Kendor / No Resp)";
    modbusHealthy = false;
  } else if (modbusCode === 0xE0 || modbusCode === 224) {
    modbusText = "INVALID SLAVE (0xE0 ID Salah)";
    modbusHealthy = false;
  } else if (modbusCode === 0x02 || modbusCode === 2) {
    modbusText = "ILLEGAL ADDR (0x02 Register Salah)";
    modbusHealthy = false;
  } else if (modbusCode !== 0) {
    modbusText = `ERROR (0x${modbusCode.toString(16).toUpperCase()})`;
    modbusHealthy = false;
  }

  return {
    time: timeStr,
    vR,
    vS,
    vT,
    iR,
    iS,
    iT,
    tempRoom,
    tempCableR,
    tempCableS,
    tempCableT,
    powerKW: payload.p !== undefined ? Number(payload.p) : +((vR * iR * 3 * 0.95) / 1000).toFixed(2),
    unbalancePct,
    anomalyScore: payload.st === 1 ? 0.85 : 0.05,
    csq: payload.csq ?? 26,
    kb: payload.kb ?? 2150,
    modbusCode,
    modbusText,
    modbusHealthy,
    isRtcSynced: payload.rtc !== undefined ? payload.rtc === 1 : true,
    rtcStatusText: (payload.rtc !== undefined ? payload.rtc === 1 : true)
      ? "Terkalibrasi (Sinkron 4G • Backup OK)"
      : "Perlu Sinkronisasi (NTP Offline)",
    isMqttLive: true,
    rawTimestamp: Date.now(),
  };
}

export function mapDbRowToSnapshot(row: any) {
  const d = row.timestamp ? new Date(row.timestamp) : new Date();
  const timeStr = isNaN(d.getTime())
    ? String(row.timestamp || "00:00:00").slice(-8)
    : d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const getTemp = (val: any, fallback: number = 28.0) => {
    if (val === undefined || val === null) return fallback;
    const n = Number(val);
    return isNaN(n) || n <= 0 ? fallback : n;
  };

  return {
    time: timeStr,
    vR: Number(row.v_r ?? 0.0),
    vS: Number(row.v_s ?? 0.0),
    vT: Number(row.v_t ?? 0.0),
    iR: Number(row.i_r ?? 0.0),
    iS: Number(row.i_s ?? 0.0),
    iT: Number(row.i_t ?? 0.0),
    tempRoom: getTemp(row.temp_room, 27.0),
    tempCableR: getTemp(row.temp_cable_r, 28.0),
    tempCableS: getTemp(row.temp_cable_s, 28.0),
    tempCableT: getTemp(row.temp_cable_t, 28.0),
    powerKW: Number(row.power_kw ?? 0.0),
    unbalancePct: Number(row.unbalance_pct ?? 0.0),
    anomalyScore: Number(row.anomaly_score ?? 0.05),
    healthIndex: Number(row.health_index ?? 98),
    csq: 26,
    modbusCode: 0,
    modbusText: "ONLINE (0x00 OK)",
    modbusHealthy: true,
    isRtcSynced: true,
    rtcStatusText: "Terkalibrasi (Sinkron 4G • Backup OK)",
    isMqttLive: true,
    rawTimestamp: isNaN(d.getTime()) ? 0 : d.getTime(),
  };
}


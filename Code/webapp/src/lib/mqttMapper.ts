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
}

export function mapMqttPayloadToSnapshot(payload: MqttPayload) {
  const date = payload.ts ? new Date(payload.ts * 1000) : new Date();
  const timeStr = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const vR = payload.vr ?? 220.5;
  const vS = payload.vs ?? 221.2;
  const vT = payload.vt ?? 219.8;
  const iR = payload.ir ?? 4.82;
  const iS = payload.is ?? 4.75;
  const iT = payload.it ?? 4.91;

  const tempCableR = payload.tr ?? 48.5;
  const tempCableS = payload.ts_t ?? 51.2;
  const tempCableT = payload.tt ?? 49.8;
  const tempRoom = 31.5;

  const avgI = (iR + iS + iT) / 3;
  const maxIDiff = Math.max(Math.abs(iR - avgI), Math.abs(iS - avgI), Math.abs(iT - avgI));
  const unbalancePct = avgI > 0 ? +((maxIDiff / avgI) * 100).toFixed(1) : 0;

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
    powerKW: payload.p ?? +((vR * iR * 3 * 0.95) / 1000).toFixed(2),
    unbalancePct,
    anomalyScore: payload.st === 1 ? 0.85 : 0.05,
    csq: payload.csq ?? 24,
    kb: payload.kb ?? 2150,
    isMqttLive: true
  };
}

export function mapDbRowToSnapshot(row: any) {
  const d = row.timestamp ? new Date(row.timestamp) : new Date();
  const timeStr = isNaN(d.getTime())
    ? String(row.timestamp || "00:00:00").slice(-8)
    : d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return {
    time: timeStr,
    vR: Number(row.v_r ?? 220.0),
    vS: Number(row.v_s ?? 220.0),
    vT: Number(row.v_t ?? 220.0),
    iR: Number(row.i_r ?? 10.0),
    iS: Number(row.i_s ?? 10.0),
    iT: Number(row.i_t ?? 10.0),
    tempRoom: Number(row.temp_room ?? 29.2),
    tempCableR: Number(row.temp_cable_r ?? 35.0),
    tempCableS: Number(row.temp_cable_s ?? 35.0),
    tempCableT: Number(row.temp_cable_t ?? 35.0),
    powerKW: Number(row.power_kw ?? 6.6),
    unbalancePct: Number(row.unbalance_pct ?? 2.5),
    anomalyScore: Number(row.anomaly_score ?? 0.05),
    healthIndex: Number(row.health_index ?? 96),
    csq: 24,
    isMqttLive: true
  };
}


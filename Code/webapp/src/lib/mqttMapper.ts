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

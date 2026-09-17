const mqtt = require('mqtt');
const { saveTelemetry } = require('./db');

const MQTT_BROKER = process.env.MQTT_BROKER || 'mqtt://broker.emqx.io:1883';
const TELEMETRY_TOPIC = process.env.MQTT_TOPIC || 'gapin/gardu/+/telemetry';

function startMqttCollector() {
  console.log(`🔌 Connecting MQTT Collector to ${MQTT_BROKER}...`);
  const connectOptions = {
    clientId: `gapin_backend_${Math.random().toString(16).substring(2, 8)}`,
    clean: true,
    reconnectPeriod: 3000,
    rejectUnauthorized: false
  };

  if (process.env.MQTT_USERNAME) {
    connectOptions.username = process.env.MQTT_USERNAME;
  }
  if (process.env.MQTT_PASSWORD) {
    connectOptions.password = process.env.MQTT_PASSWORD;
  }

  const client = mqtt.connect(MQTT_BROKER, connectOptions);

  client.on('connect', () => {
    console.log(`🌐 MQTT Collector Online! Subscribing to topic: ${TELEMETRY_TOPIC}`);
    client.subscribe(TELEMETRY_TOPIC, (err) => {
      if (err) console.error('❌ MQTT Subscription Error:', err);
    });
  });

  client.on('error', (err) => {
    console.error('❌ MQTT Connection Error:', err.message);
  });

  client.on('message', async (topic, payload) => {
    try {
      const payloadStr = payload.toString();
      const sanitized = payloadStr.replace(/:\s*nan\b/gi, ':null');
      const parsed = JSON.parse(sanitized);

      // Extract gardu ID from topic or payload
      const topicParts = topic.split('/');
      const rawId = parsed.id || parsed.gardu_id || (topicParts.length >= 3 ? topicParts[2] : 'G01');
      const garduId = (String(rawId).includes('001') || rawId === 'G01') ? 'G01' : rawId;

      // Map short keys or standard JSON keys
      const dataToSave = {
        gardu_id: garduId,
        v_r: parsed.vr !== undefined ? Number(parsed.vr) : (parsed.v_r !== undefined ? Number(parsed.v_r) : (parsed.electrical?.voltage?.R || 220.0)),
        v_s: parsed.vs !== undefined ? Number(parsed.vs) : (parsed.v_s !== undefined ? Number(parsed.v_s) : (parsed.electrical?.voltage?.S || 220.0)),
        v_t: parsed.vt !== undefined ? Number(parsed.vt) : (parsed.v_t !== undefined ? Number(parsed.v_t) : (parsed.electrical?.voltage?.T || 220.0)),
        i_r: parsed.ir !== undefined ? Number(parsed.ir) : (parsed.i_r !== undefined ? Number(parsed.i_r) : (parsed.electrical?.current?.R || 10.0)),
        i_s: parsed.is !== undefined ? Number(parsed.is) : (parsed.i_s !== undefined ? Number(parsed.i_s) : (parsed.electrical?.current?.S || 10.0)),
        i_t: parsed.it !== undefined ? Number(parsed.it) : (parsed.i_t !== undefined ? Number(parsed.i_t) : (parsed.electrical?.current?.T || 10.0)),
        power_kw: parsed.p !== undefined ? (Number(parsed.p) > 100 ? +(Number(parsed.p) / 1000.0).toFixed(2) : +Number(parsed.p).toFixed(2)) : (parsed.power_kw || 6.6),
        temp_cable_r: parsed.tr !== undefined ? Number(parsed.tr) : (parsed.temp_cable_r !== undefined ? Number(parsed.temp_cable_r) : (parsed.thermal?.cable_R || 35.0)),
        temp_cable_s: parsed.ts_t !== undefined ? Number(parsed.ts_t) : (parsed.temp_cable_s !== undefined ? Number(parsed.temp_cable_s) : (parsed.thermal?.cable_S || 35.0)),
        temp_cable_t: parsed.tt !== undefined ? Number(parsed.tt) : (parsed.temp_cable_t !== undefined ? Number(parsed.temp_cable_t) : (parsed.thermal?.cable_T || 35.0)),
        temp_room: parsed.amb !== undefined ? Number(parsed.amb) : (parsed.temp_room !== undefined ? Number(parsed.temp_room) : (parsed.tempRoom || 29.2)),
        raw_json: payloadStr
      };

      // Calculate NEMA Unbalance Percentage
      const ir = dataToSave.i_r;
      const is = dataToSave.i_s;
      const it = dataToSave.i_t;
      const iAvg = (ir + is + it) / 3.0;
      let unbalancePct = 2.5;
      if (iAvg > 0.05) {
        const maxDiff = Math.max(Math.abs(ir - iAvg), Math.abs(is - iAvg), Math.abs(it - iAvg));
        unbalancePct = +((maxDiff / iAvg) * 100.0).toFixed(1);
      }
      if (parsed.unbalance_pct !== undefined) unbalancePct = Number(parsed.unbalance_pct);
      dataToSave.unbalance_pct = unbalancePct;

      // Anomaly Score and Health Index
      const maxTemp = Math.max(dataToSave.temp_cable_r, dataToSave.temp_cable_s, dataToSave.temp_cable_t);
      let anomalyScore = parsed.anomaly_score !== undefined ? Number(parsed.anomaly_score) : 0.05;
      if (maxTemp >= 70.0 || unbalancePct > 20.0) {
        anomalyScore = 0.85;
      } else if (maxTemp >= 55.0 || unbalancePct > 10.0) {
        anomalyScore = 0.45;
      }

      let healthIndex = parsed.health_index !== undefined ? Number(parsed.health_index) : 96;
      if (anomalyScore >= 0.7) {
        healthIndex = 65;
      } else if (anomalyScore >= 0.4) {
        healthIndex = 82;
      }
      dataToSave.anomaly_score = anomalyScore;
      dataToSave.health_index = healthIndex;

      await saveTelemetry(dataToSave);
      console.log(`💾 [MQTT -> DB] ${dataToSave.gardu_id} | V_R=${dataToSave.v_r}V I_R=${dataToSave.i_r}A | TR=${dataToSave.temp_cable_r}°C TS=${dataToSave.temp_cable_s}°C TT=${dataToSave.temp_cable_t}°C | Unbalance=${dataToSave.unbalance_pct}% | Health=${dataToSave.health_index}%`);
    } catch (err) {
      console.error('⚠️ Error parsing MQTT payload:', err.message);
    }
  });

  client.on('error', (err) => {
    console.error('❌ MQTT Collector Connection Error:', err.message);
  });

  return client;
}

module.exports = { startMqttCollector };

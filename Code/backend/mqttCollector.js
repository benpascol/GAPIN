const mqtt = require('mqtt');
const { saveTelemetry } = require('./db');

const MQTT_BROKER = process.env.MQTT_BROKER || 'mqtt://broker.emqx.io:1883';
const TELEMETRY_TOPIC = process.env.MQTT_TOPIC || 'gapin/gardu/+/telemetry';

function startMqttCollector() {
  console.log(`🔌 Connecting MQTT Collector to ${MQTT_BROKER}...`);
  const client = mqtt.connect(MQTT_BROKER, {
    clientId: `gapin_backend_${Math.random().toString(16).substring(2, 8)}`,
    clean: true,
    reconnectPeriod: 3000
  });

  client.on('connect', () => {
    console.log(`🌐 MQTT Collector Online! Subscribing to topic: ${TELEMETRY_TOPIC}`);
    client.subscribe(TELEMETRY_TOPIC, (err) => {
      if (err) console.error('❌ MQTT Subscription Error:', err);
    });
  });

  client.on('message', async (topic, payload) => {
    try {
      const payloadStr = payload.toString();
      const parsed = JSON.parse(payloadStr);

      // Extract gardu ID from topic or payload
      const topicParts = topic.split('/');
      const garduId = parsed.id || parsed.gardu_id || (topicParts.length >= 3 ? topicParts[2] : 'G01');

      // Map short keys or standard JSON keys
      const dataToSave = {
        gardu_id: garduId,
        v_r: parsed.vr !== undefined ? parsed.vr : (parsed.electrical?.voltage?.R || 220.0),
        v_s: parsed.vs !== undefined ? parsed.vs : (parsed.electrical?.voltage?.S || 220.0),
        v_t: parsed.vt !== undefined ? parsed.vt : (parsed.electrical?.voltage?.T || 220.0),
        i_r: parsed.ir !== undefined ? parsed.ir : (parsed.electrical?.current?.R || 10.0),
        i_s: parsed.is !== undefined ? parsed.is : (parsed.electrical?.current?.S || 10.0),
        i_t: parsed.it !== undefined ? parsed.it : (parsed.electrical?.current?.T || 10.0),
        power_kw: parsed.p !== undefined ? parsed.p : 6.6,
        temp_cable_r: parsed.tr !== undefined ? parsed.tr : (parsed.thermal?.cable_R || 35.0),
        temp_cable_s: parsed.ts_t !== undefined ? parsed.ts_t : (parsed.thermal?.cable_S || 35.0),
        temp_cable_t: parsed.tt !== undefined ? parsed.tt : (parsed.thermal?.cable_T || 35.0),
        temp_room: parsed.tempRoom || 29.2,
        unbalance_pct: parsed.unbalance_pct || 2.5,
        anomaly_score: parsed.anomaly_score || 0.08,
        health_index: parsed.health_index || 96
      };

      await saveTelemetry(dataToSave);
      // console.log(`💾 Saved Telemetry to DB [${garduId}]: V_R=${dataToSave.v_r}V, I_R=${dataToSave.i_r}A`);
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

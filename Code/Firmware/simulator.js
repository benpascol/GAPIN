const mqtt = require("mqtt");

// EMQX Public MQTT Broker
const BROKER_URL = "mqtt://broker.emqx.io:1883";
const TOPIC = "gapin/gardu/G01/telemetry";

console.log("=================================================================");
console.log("    🔥 GAPIN ESP32 4G LTE SIMULATOR — CLOUD MQTT PUBLISHER 🔥   ");
console.log("=================================================================");
console.log(`[CONNECTING] Connecting to Cloud MQTT Broker: ${BROKER_URL}...`);

const client = mqtt.connect(BROKER_URL, {
  clientId: `esp32_gapin_gardu01_${Math.random().toString(16).substring(2, 8)}`,
  keepalive: 60,
  reconnectPeriod: 2000,
});

let step = 0;

client.on("connect", () => {
  console.log("✅ [MQTT CONNECTED] ESP32 4G LTE Simulator connected to EMQX Cloud!");
  console.log(`📡 Publishing telemetry payload every 3 seconds to topic: ${TOPIC}\n`);

  setInterval(() => {
    step++;
    const nowTs = Math.floor(Date.now() / 1000);

    // Realistic fluctuations simulating active transformer load
    const baseV = 220 + Math.sin(step * 0.2) * 2.5;
    const baseI = 4.8 + Math.cos(step * 0.15) * 0.8;
    const baseTempR = 48.0 + Math.sin(step * 0.1) * 3.0;

    const payload = {
      id: "G01",
      ts: nowTs,
      vr: +(baseV + (Math.random() * 0.6 - 0.3)).toFixed(1),
      vs: +(baseV - 0.8 + (Math.random() * 0.6 - 0.3)).toFixed(1),
      vt: +(baseV + 0.5 + (Math.random() * 0.6 - 0.3)).toFixed(1),
      ir: +(baseI + (Math.random() * 0.2 - 0.1)).toFixed(2),
      is: +(baseI - 0.15 + (Math.random() * 0.2 - 0.1)).toFixed(2),
      it: +(baseI + 0.1 + (Math.random() * 0.2 - 0.1)).toFixed(2),
      tr: +(baseTempR + (Math.random() * 0.5 - 0.25)).toFixed(1),
      ts_t: +(baseTempR + 1.8 + (Math.random() * 0.5 - 0.25)).toFixed(1),
      tt: +(baseTempR - 1.2 + (Math.random() * 0.5 - 0.25)).toFixed(1),
      p: +((baseV * baseI * 3 * 0.95) / 1000).toFixed(2),
      f: 50.0,
      st: baseTempR > 65.0 ? 1 : 0, // Alarm status if overheated
      csq: 24 + Math.floor(Math.random() * 3 - 1),
      kb: 2150 + step * 2
    };

    const jsonStr = JSON.stringify(payload);
    client.publish(TOPIC, jsonStr, { qos: 0 });

    console.log(`[PUB #${step}] Sent to ${TOPIC}:`);
    console.log(`   └─ Payload: ${jsonStr}`);
  }, 3000);
});

client.on("error", (err) => {
  console.error("❌ [MQTT ERROR]", err.message);
});

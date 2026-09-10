"use client";
import { useEffect, useState } from "react";
import mqtt from "mqtt";
import { mapMqttPayloadToSnapshot, MqttPayload } from "@/lib/mqttMapper";

const MQTT_BROKER_URL = "wss://broker.emqx.io:8084/mqtt";
const MQTT_TOPIC = "gapin/gardu/+/telemetry";

export function useMqttTelemetry() {
  const [mqttConnected, setMqttConnected] = useState(false);
  const [latestMqttSnapshot, setLatestMqttSnapshot] = useState<any>(null);
  const [brokerUrl, setBrokerUrl] = useState(MQTT_BROKER_URL);

  useEffect(() => {
    console.log("[MQTT] Connecting to Public EMQX Broker:", MQTT_BROKER_URL);
    const client = mqtt.connect(MQTT_BROKER_URL, {
      clientId: `gapin_web_${Math.random().toString(16).substring(2, 8)}`,
      clean: true,
      connectTimeout: 15000,
      reconnectPeriod: 5000,
    });

    client.on("connect", () => {
      console.log("[MQTT] Connected to EMQX Cloud Broker ✅");
      setMqttConnected(true);
      client.subscribe(MQTT_TOPIC, (err) => {
        if (!err) {
          console.log(`[MQTT] Subscribed to topic: ${MQTT_TOPIC} ✅`);
        }
      });
    });

    client.on("message", (topic, message) => {
      try {
        const payload: MqttPayload = JSON.parse(message.toString());
        console.log("[MQTT] Received Telemetry Payload from Cloud:", payload);
        const snapshot = mapMqttPayloadToSnapshot(payload);
        setLatestMqttSnapshot(snapshot);
      } catch (e) {
        console.error("[MQTT] Error parsing payload:", e);
      }
    });

    client.on("error", (err) => {
      console.error("[MQTT] Connection Error:", err);
      setMqttConnected(false);
    });

    client.on("offline", () => {
      setMqttConnected(false);
    });

    return () => {
      client.end(true);
    };
  }, []);

  return { mqttConnected, latestMqttSnapshot, brokerUrl };
}

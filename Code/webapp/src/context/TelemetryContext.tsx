"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import mqtt from "mqtt";
import { GARDU_LIST, generateTimeSeriesData } from "@/lib/mockData";
import { mapMqttPayloadToSnapshot, mapDbRowToSnapshot, MqttPayload } from "@/lib/mqttMapper";
import { Gardu } from "@/components/HeaderPanel";

const MQTT_BROKER_URL = "wss://i5a8a511.ala.asia-southeast1.emqxsl.com:8084/mqtt";
const MQTT_TOPIC = "gapin/gardu/+/telemetry";

export interface AlertItem {
  id: string;
  time: string;
  gardu: string;
  severity: "critical" | "warning" | "info";
  title: string;
  message: string;
  status: "unresolved" | "investigating" | "resolved";
  assignedTo?: string;
}

interface TelemetryContextType {
  selectedGardu: Gardu;
  setSelectedGardu: (gardu: Gardu) => void;
  garduList: Gardu[];
  mqttConnected: boolean;
  latestMqttSnapshot: any;
  brokerUrl: string;
  isLive: boolean;
  setIsLive: (live: boolean) => void;
  chartData: any[];
  currentData: any;
  lastUpdated: string;
  gdriveConnected: boolean;
  alerts: AlertItem[];
  dismissAlert: (id: string) => void;
  resolveAlert: (id: string, operatorNote?: string) => void;
  addAlert: (alert: Omit<AlertItem, "id">) => void;
  sendDownlinkCommand: (command: string, params?: any) => Promise<boolean>;
  audioAlarmEnabled: boolean;
  toggleAudioAlarm: () => void;
  playAlarmSound: (severity?: "critical" | "warning") => void;
}

// Synthetic Web Audio API Chime & Emergency Siren (100% Offline & Pure Native)
export function playSyntheticAlarm(severity: "critical" | "warning" = "critical") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (severity === "critical") {
      // Industrial Two-Tone Emergency Siren: 880Hz then 660Hz pulse
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      playTone(880, 0, 0.22);
      playTone(660, 0.24, 0.22);
      playTone(880, 0.48, 0.3);
    } else {
      // Warning Chime: Clean double chime 523Hz (C5) & 659Hz (E5)
      const playChime = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(0.1, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      playChime(523.25, 0, 0.18);
      playChime(659.25, 0.16, 0.28);
    }
  } catch (err) {
    console.warn("[WebAudio] Audio playback blocked or unavailable:", err);
  }
}

const TelemetryContext = createContext<TelemetryContextType | undefined>(undefined);

export const TelemetryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedGardu, setSelectedGardu] = useState<Gardu>(GARDU_LIST[0]);
  const [isLive, setIsLive] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [gdriveConnected, setGdriveConnected] = useState<boolean>(false);
  const [mqttConnected, setMqttConnected] = useState(false);
  const [latestMqttSnapshot, setLatestMqttSnapshot] = useState<any>(null);
  const [clientInstance, setClientInstance] = useState<mqtt.MqttClient | null>(null);

  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: "ALT-001",
      time: "10:14:22",
      gardu: "GARDU-MJK-001",
      severity: "critical",
      title: "Ketidakseimbangan Beban Fasa R Kritis",
      message: "Beban Fasa R mencapai 142A melebihi batas unbalance NEMA (18.4%). Berpotensi memanaskan kawat netral.",
      status: "unresolved",
    },
    {
      id: "ALT-002",
      time: "09:48:10",
      gardu: "GARDU-MJK-001",
      severity: "warning",
      title: "Temperatur Isolasi Trafo Melebihi 68°C",
      message: "Sensor MLX90614 mendeteksi peningkatan suhu casing oli trafo menjadi 71.4°C pada jam WBP.",
      status: "investigating",
      assignedTo: "Regu Yantek Alpha (Spv. Hariadi)",
    },
    {
      id: "ALT-003",
      time: "08:30:00",
      gardu: "GARDU-MJS-002",
      severity: "info",
      title: "Sinkronisasi Telemetri IoT Berhasil",
      message: "Koneksi 4G LTE A7670C Telkomsel SIMPATI stabil (CSQ 28). Packet loss 0.0%.",
      status: "resolved",
    },
  ]);

  // Audio Alarm Siren State (K3 Alerts)
  const [audioAlarmEnabled, setAudioAlarmEnabled] = useState<boolean>(true);

  // Load audio alarm preference from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("gapin_audio_alarm_enabled");
      if (saved !== null) {
        setAudioAlarmEnabled(saved === "true");
      }
    } catch {}
  }, []);

  const toggleAudioAlarm = () => {
    setAudioAlarmEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("gapin_audio_alarm_enabled", String(next));
      } catch {}
      if (next) {
        playSyntheticAlarm("warning"); // feedback chime
      }
      return next;
    });
  };

  const playAlarmSound = (severity: "critical" | "warning" = "critical") => {
    if (audioAlarmEnabled) {
      playSyntheticAlarm(severity);
    }
  };

  // Function to fetch historical telemetry from Backend Database
  const fetchGarduHistory = async (garduId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/telemetry/history?gardu=${garduId}&limit=30`);
      if (res.ok) {
        const json = await res.json();
        if (json && json.success && Array.isArray(json.data) && json.data.length > 0) {
          const mapped = json.data.map(mapDbRowToSnapshot);
          setChartData(mapped);
          const latest = mapped[mapped.length - 1];
          setLatestMqttSnapshot(latest);
          setLastUpdated(latest.time || new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
          return true;
        }
      }
    } catch (err) {
      console.warn("[TelemetryContext] Backend history not available, falling back to mock:", err);
    }
    return false;
  };

  // Initialize initial history & GDrive status
  useEffect(() => {
    fetchGarduHistory(selectedGardu.id).then((hasData) => {
      if (!hasData) {
        setChartData(generateTimeSeriesData());
        const now = new Date();
        setLastUpdated(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      }
    });

    fetch("http://localhost:5000/api/auth/google/status")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.isAuthenticated) {
          setGdriveConnected(true);
        }
      })
      .catch(() => {});
  }, []);

  // Refetch history when selectedGardu changes
  useEffect(() => {
    fetchGarduHistory(selectedGardu.id).then((hasData) => {
      if (!hasData) {
        setChartData(generateTimeSeriesData());
      }
    });
  }, [selectedGardu.id]);

  // Keep telemetry synchronized with real SQLite database (every 3s when isLive)
  useEffect(() => {
    if (!isLive) return;
    const timer = setInterval(() => {
      fetchGarduHistory(selectedGardu.id);
    }, 3000);
    return () => clearInterval(timer);
  }, [isLive, selectedGardu.id]);

  // Persistent MQTT Connection
  useEffect(() => {
    console.log("[TelemetryContext] Initializing persistent MQTT Client:", MQTT_BROKER_URL);
    const client = mqtt.connect(MQTT_BROKER_URL, {
      clientId: `gapin_web_${Math.random().toString(16).substring(2, 8)}`,
      username: "pln_gardu_node",
      password: "GapinPln2026Mjk",
      clean: true,
      connectTimeout: 15000,
      reconnectPeriod: 5000,
    });

    client.on("connect", () => {
      console.log("[TelemetryContext] Connected to EMQX Cloud Broker.");
      setMqttConnected(true);
      client.subscribe(MQTT_TOPIC, (err) => {
        if (!err) {
          console.log(`[TelemetryContext] Subscribed to ${MQTT_TOPIC}`);
        }
      });
    });

    client.on("message", (topic, message) => {
      try {
        const rawStr = message.toString();
        const sanitized = rawStr.replace(/:\s*nan\b/gi, ':null');
        const payload: MqttPayload = JSON.parse(sanitized);
        const snapshot = mapMqttPayloadToSnapshot(payload);
        setLatestMqttSnapshot(snapshot);
      } catch (e) {
        console.error("[TelemetryContext] Error parsing MQTT payload:", e);
      }
    });

    client.on("error", (err) => {
      console.error("[TelemetryContext] Connection Error:", err);
      setMqttConnected(false);
    });

    client.on("offline", () => {
      setMqttConnected(false);
    });

    setClientInstance(client);

    return () => {
      console.log("[TelemetryContext] Tearing down MQTT Client.");
      client.end(true);
    };
  }, []);

  // Ingest MQTT payload to history buffer
  useEffect(() => {
    if (!latestMqttSnapshot || !isLive) return;

    setChartData((prev) => {
      const newData = [...prev];
      if (newData.length > 30) newData.shift();
      newData.push(latestMqttSnapshot);
      return newData;
    });
    setLastUpdated(latestMqttSnapshot.time || new Date().toLocaleTimeString("id-ID"));
  }, [latestMqttSnapshot, isLive]);

  // Fallback simulation when MQTT is offline or paused
  useEffect(() => {
    if (!isLive || mqttConnected) return;

    const interval = setInterval(() => {
      setChartData((prev) => {
        if (prev.length === 0) return prev;
        const newData = [...prev];
        const last = newData[newData.length - 1];
        newData.shift();

        const now = new Date();
        const timeStr = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

        const dV = (Math.random() * 2 - 1) * 0.5;
        const dI = (Math.random() * 2 - 1) * 1.5;

        const nextPoint = {
          time: timeStr,
          vR: +(Math.min(235, Math.max(220, last.vR + dV))).toFixed(1),
          vS: +(Math.min(235, Math.max(220, last.vS + dV * 0.9))).toFixed(1),
          vT: +(Math.min(235, Math.max(220, last.vT + dV * 1.1))).toFixed(1),
          iR: +(Math.max(10, last.iR + dI)).toFixed(1),
          iS: +(Math.max(10, last.iS + dI * 0.8)).toFixed(1),
          iT: +(Math.max(10, last.iT + dI * 1.2)).toFixed(1),
          tempRoom: +(last.tempRoom + (Math.random() * 0.2 - 0.1)).toFixed(1),
          tempCableR: +(Math.min(65, Math.max(35, last.tempCableR + dI * 0.05))).toFixed(1),
          tempCableS: +(Math.min(65, Math.max(35, last.tempCableS + dI * 0.04))).toFixed(1),
          tempCableT: +(Math.min(65, Math.max(35, last.tempCableT + dI * 0.06))).toFixed(1),
          powerKW: +(last.powerKW + dI * 0.05).toFixed(2),
          unbalancePct: +(Math.min(15, Math.max(1, last.unbalancePct + (Math.random() * 0.4 - 0.2)))).toFixed(1),
          anomalyScore: +(Math.min(1, Math.max(0, last.anomalyScore + (Math.random() * 0.02 - 0.01)))).toFixed(2),
        };

        newData.push(nextPoint);
        setLastUpdated(timeStr);
        return newData;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive, mqttConnected]);

  const currentData = useMemo(() => {
    if (chartData.length > 0) {
      return chartData[chartData.length - 1];
    }
    return {
      time: "--:--:--",
      vR: 228.4,
      vS: 227.1,
      vT: 229.2,
      iR: 54.2,
      iS: 48.6,
      iT: 62.1,
      tempRoom: 32.1,
      tempCableR: 45.2,
      tempCableS: 43.8,
      tempCableT: 47.9,
      powerKW: 37.8,
      unbalancePct: 5.4,
      anomalyScore: 0.12,
      modbusCode: 0,
      modbusText: "ONLINE (0x00 OK)",
      modbusHealthy: true,
      isRtcSynced: true,
      rtcStatusText: "3.14V (Good • Terkalibrasi)",
    };
  }, [chartData]);

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const resolveAlert = (id: string, operatorNote?: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: "resolved",
              assignedTo: operatorNote ? `Catatan: ${operatorNote}` : a.assignedTo,
            }
          : a
      )
    );
  };

  const addAlert = (alert: Omit<AlertItem, "id">) => {
    const id = `ALT-${Date.now().toString().slice(-4)}`;
    setAlerts((prev) => [{ id, ...alert }, ...prev]);
    if (alert.severity === "critical" || alert.severity === "warning") {
      playAlarmSound(alert.severity);
    }
  };

  const sendDownlinkCommand = async (command: string, params?: any): Promise<boolean> => {
    if (!clientInstance || !mqttConnected) {
      console.warn("[TelemetryContext] Cannot send command, MQTT not connected.");
      return false;
    }
    const targetId = selectedGardu.id.includes("001") || selectedGardu.id === "G01" ? "G01" : selectedGardu.id;
    const topicCmd = `gapin/gardu/${targetId}/cmd`;
    const payload = JSON.stringify({
      cmd: command,
      command: command,
      gardu: targetId,
      params: params || {},
      ts: Math.floor(Date.now() / 1000),
      timestamp: new Date().toISOString(),
    });

    return new Promise((resolve) => {
      clientInstance.publish(topicCmd, payload, { qos: 1 }, (err) => {
        if (err) {
          console.error("[TelemetryContext] Downlink command failed:", err);
          resolve(false);
        } else {
          console.log(`[TelemetryContext] Published command to ${topicCmd}:`, payload);
          clientInstance.publish(`gapin/gardu/${targetId}/command`, payload, { qos: 1 });
          resolve(true);
        }
      });
    });
  };

  return (
    <TelemetryContext.Provider
      value={{
        selectedGardu,
        setSelectedGardu,
        garduList: GARDU_LIST,
        mqttConnected,
        latestMqttSnapshot,
        brokerUrl: MQTT_BROKER_URL,
        isLive,
        setIsLive,
        chartData,
        currentData,
        lastUpdated,
        gdriveConnected,
        alerts,
        dismissAlert,
        resolveAlert,
        addAlert,
        sendDownlinkCommand,
        audioAlarmEnabled,
        toggleAudioAlarm,
        playAlarmSound,
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
};

export const useTelemetry = () => {
  const context = useContext(TelemetryContext);
  if (!context) {
    throw new Error("useTelemetry must be used within a TelemetryProvider");
  }
  return context;
};

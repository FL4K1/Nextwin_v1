"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { vitalsAPI, vitalsSocket, getToken } from "@/lib/api";
import { type VitalReading, type DigitalTwinState, type AnomalyAlert } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { isShowcaseMode, SHOWCASE_TOKEN_VALUE } from "@/lib/showcase";

const createShowcaseVitals = (): Record<string, VitalReading> => {
  const now = new Date().toISOString();
  return {
    heart_rate: { id: "demo-hr", value: 72, unit: "bpm", metric_type: "heart_rate", recorded_at: now, is_anomaly: false },
    blood_pressure: { id: "demo-bp", value: 120, unit: "mmHg", metric_type: "blood_pressure", recorded_at: now, is_anomaly: false, metadata: { systolic: 120, diastolic: 80 } },
    oxygen_saturation: { id: "demo-spo2", value: 98.2, unit: "%", metric_type: "oxygen_saturation", recorded_at: now, is_anomaly: false },
    temperature: { id: "demo-temp", value: 36.6, unit: "°C", metric_type: "temperature", recorded_at: now, is_anomaly: false },
    steps: { id: "demo-steps", value: 8420, unit: "steps", metric_type: "steps", recorded_at: now, is_anomaly: false },
    sleep: { id: "demo-sleep", value: 7.6, unit: "hrs", metric_type: "sleep", recorded_at: now, is_anomaly: false },
    respiratory_rate: { id: "demo-rr", value: 16, unit: "br/m", metric_type: "respiratory_rate", recorded_at: now, is_anomaly: false },
  };
};

interface RealtimeContextType {
  vitals: Record<string, VitalReading>;
  twinState: DigitalTwinState | null;
  isConnected: boolean;
  isSimulated: boolean;
  lastUpdate: Date | null;
  anomalies: AnomalyAlert[]; // Real-time health alerts
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [vitals, setVitals] = useState<Record<string, VitalReading>>({});
  const [twinState, setTwinState] = useState<DigitalTwinState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isSimulated, setIsSimulated] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>([]);

  const fetchInitialData = useCallback(async () => {
    const token = getToken();
    if (isShowcaseMode() && (!token || token === SHOWCASE_TOKEN_VALUE)) {
      setVitals(createShowcaseVitals());
      setTwinState({
        id: "showcase-twin",
        risk_scores: {
          Cardiac: 0.14,
          Diabetes: 0.21,
          Respiratory: 0.08,
          Hypertension: 0.27,
          Stroke: 0.06,
        },
        active_conditions: ["Pre-Hypertensive Monitoring", "Preventive Metabolic Optimization"],
        predicted_events: [
          { event: "Elevated afternoon systolic variance", probability: 0.24, timeframe: "7 days" },
          { event: "Circadian recovery dip after late screen time", probability: 0.16, timeframe: "3 days" },
          { event: "Autonomic stress spike correlation", probability: 0.29, timeframe: "48 hours" },
        ],
        last_updated: new Date().toISOString(),
        model_version: "NexTwin GNN + Transformer v1.2",
      });
      setIsSimulated(true);
      setLastUpdate(new Date());
      return;
    }

    try {
      const [latestVitals, state] = await Promise.all([
        vitalsAPI.getLatest(),
        vitalsAPI.getTwinState(),
      ]);

      const vitalsMap: Record<string, VitalReading> = {};
      latestVitals.forEach((v) => {
        vitalsMap[v.metric_type] = v;
      });

      setVitals(vitalsMap);
      setTwinState(state);
      setIsSimulated(false);
      setLastUpdate(new Date());
    } catch (err) {
      console.warn("Realtime API failed, falling back to simulated data", err);
      setVitals(createShowcaseVitals());
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setIsSimulated(true);
      return;
    }

    fetchInitialData();

    const token = getToken();
    if (isShowcaseMode() && (!token || token === SHOWCASE_TOKEN_VALUE)) {
      return;
    }

    // Connect WebSocket
    const stopListening = vitalsSocket.on("vital_update", (data: Record<string, unknown>) => {
      setVitals((prev) => ({
        ...prev,
        [data.metric_type as string]: data as unknown as VitalReading,
      }));
      setLastUpdate(new Date());
    });

    const stopAnomalyListening = vitalsSocket.on("anomaly_alert", (data: Record<string, unknown>) => {
      setAnomalies((prev) => [data as unknown as AnomalyAlert, ...prev].slice(0, 50)); // Keep last 50
    });

    const stopConnListening = vitalsSocket.on("connection", (data: Record<string, unknown>) => {
      setIsConnected(data.status === "connected");
    });

    vitalsSocket.connect(user.id);

    return () => {
      stopListening();
      stopAnomalyListening();
      stopConnListening();
      vitalsSocket.disconnect();
    };
  }, [isAuthenticated, user, fetchInitialData]);

  // Simulation fallback for vitals if no real stream is active
  useEffect(() => {
    const interval = setInterval(() => {
      if (isConnected) return; // Don't simulate if we have a real connection

      setVitals((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          const v = next[key];
          if (!v) return;
          const change = (Math.random() - 0.5) * 2;
          next[key] = { 
            ...v, 
            value: Number((v.value + (v.value > 0 ? change : 0)).toFixed(1)),
            recorded_at: new Date().toISOString()
          };
        });
        return next;
      });
      setLastUpdate(new Date());
    }, 3000);

    return () => clearInterval(interval);
  }, [isConnected]);

  return (
    <RealtimeContext.Provider value={{ vitals, twinState, isConnected, isSimulated, lastUpdate, anomalies }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error("useRealtime must be used within a RealtimeProvider");
  }
  return context;
}

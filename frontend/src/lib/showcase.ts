import type { UserProfile, SimulationResponse, MedicalRecord, GeospatialResponse, BehavioralResponse, SimilarityResponse } from "./api";
import type { AISummary, VoiceInsight } from "./types";

export const SHOWCASE_TOKEN_VALUE = "__nexttwin_showcase_session__";

export function isShowcaseMode(): boolean {
  return process.env.NEXT_PUBLIC_SHOWCASE_MODE === "true";
}

export const SHOWCASE_USER: UserProfile = {
  id: "00000000-0000-4000-8000-000000000001",
  username: "alex.mercer",
  email: "alex.mercer@nexttwin.health",
  first_name: "Alex",
  last_name: "Mercer",
  role: "patient",
  did_identifier: "did:polygon:0x9fA4e2B1...72E1",
};

export function runShowcaseSimulation(scenario: Record<string, boolean>): SimulationResponse {
  const original_risks: Record<string, number> = {
    cardiac: 0.18,
    diabetes: 0.24,
    respiratory: 0.09,
    hypertension: 0.31,
    stroke: 0.07,
    overall_health: 0.82,
  };

  const adjusted = { ...original_risks };
  const clinical_summary: string[] = [];

  if (scenario.increase_exercise) {
    adjusted.cardiac = +(adjusted.cardiac * 0.8).toFixed(3);
    adjusted.diabetes = +(adjusted.diabetes * 0.7).toFixed(3);
    adjusted.overall_health = +Math.min(1.0, adjusted.overall_health * 1.07).toFixed(3);
    clinical_summary.push("Regular aerobic exercise (30 min/day) projects a ~20% cardiac and ~30% glycemic risk reduction.");
  }

  if (scenario.reduce_sodium) {
    adjusted.hypertension = +(adjusted.hypertension * 0.75).toFixed(3);
    adjusted.stroke = +(adjusted.stroke * 0.85).toFixed(3);
    clinical_summary.push("Dietary sodium restriction (<1500mg/day) lowers hypertension trajectory by ~25%.");
  }

  if (scenario.improve_sleep) {
    adjusted.cardiac = +(adjusted.cardiac * 0.9).toFixed(3);
    adjusted.overall_health = +Math.min(1.0, adjusted.overall_health * 1.05).toFixed(3);
    clinical_summary.push("7.5+ hrs circadian sleep stability reduces resting autonomic strain and improves HRV recovery.");
  }

  if (scenario.quit_smoking) {
    adjusted.cardiac = +(adjusted.cardiac * 0.75).toFixed(3);
    adjusted.respiratory = +(adjusted.respiratory * 0.6).toFixed(3);
    clinical_summary.push("Cessation rapidly reduces vascular endothelial inflammation and respiratory risk (-40%).");
  }

  if (scenario.medication_adherence) {
    for (const k of Object.keys(adjusted)) {
      if (k !== "overall_health") {
        adjusted[k] = +(adjusted[k] * 0.85).toFixed(3);
      }
    }
    clinical_summary.push("Consistent pharmacotherapy adherence stabilizes ambulatory BP & glycemic variance.");
  }

  const metric_deltas: Record<string, number> = {
    heart_rate: +(scenario.increase_exercise ? -2.8 : 0.0) + (scenario.improve_sleep ? -1.4 : 0.0),
    blood_pressure: +(scenario.reduce_sodium ? -5.5 : 0.0) + (scenario.medication_adherence ? -4.0 : 0.0),
    sleep_quality: +(scenario.improve_sleep ? 1.4 : 0.1),
  };

  return {
    original_risks,
    adjusted_risks: adjusted,
    metric_deltas,
    clinical_summary: clinical_summary.length > 0 ? clinical_summary : ["Baseline digital twin state stable."],
    scenario,
    model_version: "causal-sim-v1.2",
  };
}

export function runShowcaseScribe(transcript: string): AISummary {
  const t = transcript.toLowerCase();
  const symptoms: string[] = [];
  if (t.includes("chest") || t.includes("tight")) symptoms.push("Mild chest tightness");
  if (t.includes("headache")) symptoms.push("Tension headache");
  if (t.includes("fever")) symptoms.push("Low-grade pyrexia");
  if (t.includes("fatigue") || t.includes("tired")) symptoms.push("Exertional fatigue");
  if (t.includes("dizzy") || t.includes("dizziness")) symptoms.push("Intermittent vertigo");
  if (t.includes("breath") || t.includes("shortness")) symptoms.push("Mild dyspnea on exertion");
  if (symptoms.length === 0) symptoms.push("Routine check-in / Cardiovascular follow-up");

  const isUrgent = t.includes("chest") || t.includes("breath") || t.includes("severe");

  return {
    summary: `SOAP Note Summary — Subjective: ${transcript.slice(0, 140)}${transcript.length > 140 ? "..." : ""}. Assessment: Primary focus on ${symptoms[0].toLowerCase()}; Digital Twin vitals remain hemodynamically stable.`,
    symptoms,
    recommendations: [
      "Continue continuous ambulatory heart rate & BP telemetry",
      "Order fasting lipid panel & 12-lead ECG baseline comparison",
      "Follow-up teleconsultation in 7 days",
    ],
    metadata: {
      clinical_urgency: isUrgent ? "Moderate" : "Low",
    },
  };
}

export function runShowcaseVoiceLog(text: string): VoiceInsight {
  const lower = text.toLowerCase();
  const insights: VoiceInsight["insights"] = [];
  if (lower.includes("heart") || lower.includes("racing") || lower.includes("palpitation")) {
    insights.push({ mention: "elevated pulse", metric: "heart_rate", value: 96, confidence: 0.92 });
  } else if (lower.includes("headache") || lower.includes("stress")) {
    insights.push({ mention: "stress tension", metric: "blood_pressure", value: "132/84", confidence: 0.89 });
  } else if (lower.includes("tired") || lower.includes("sleep")) {
    insights.push({ mention: "sleep deficit", metric: "sleep", value: 5.8, confidence: 0.87 });
  } else {
    insights.push({ mention: text.slice(0, 32) || "symptom log", metric: "wellness_index", value: 84, confidence: 0.91 });
  }
  return { insights };
}

export function runShowcaseGeospatial(lat: number, lng: number): GeospatialResponse {
  return {
    location: { lat, lng },
    nearby_facilities: [
      {
        name: "NexTwin Partner Cardiac Center",
        type: "Specialized Hospital",
        distance_km: 1.8,
        eta_minutes: 6,
        services: ["Cardiology", "24x7 Trauma", "Diagnostic MRI"],
      },
      {
        name: "Apollo Preventive Diagnostics",
        type: "Diagnostic Hub",
        distance_km: 3.1,
        eta_minutes: 11,
        services: ["Blood Panel", "ECG", "Pulmonary Function"],
      },
      {
        name: "Metro Community Clinic",
        type: "Primary Care",
        distance_km: 4.4,
        eta_minutes: 14,
        services: ["General Medicine", "Vaccination"],
      },
    ],
    environmental_risk: {
      aqi: 62,
      aqi_category: "Moderate",
      heat_index: 29.4,
      humidity_pct: 64,
      pollen_level: "Low",
      risk_level: "low",
    },
    emergency_route: {
      priority: "STANDARD",
      recommended_facility: "NexTwin Partner Cardiac Center",
      distance_km: 1.8,
      eta_minutes: 6,
      ambulance_recommended: false,
    },
    spatial_insights: [
      "Air quality is favorable (AQI 62) — safe for scheduled 30-minute aerobic activity.",
      "Nearest cardiac-ready emergency unit is 1.8 km away (~6 min ETA).",
    ],
  };
}

export function runShowcaseBehavioral(): BehavioralResponse {
  return {
    stress_index: 26,
    mood: { label: "Calm & Focused", valence: 0.72, arousal: 0.38 },
    activity_readiness: 84,
    sleep_quality: 86,
    behavioral_risk_modifiers: {
      cardiac: 0.94,
      hypertension: 0.96,
      respiratory: 0.98,
    },
    insights: [
      "HRV recovery index improved +11% over the last 72 hours.",
      "Evening screen reduction correlated with +38 minutes of deep restorative sleep.",
      "Autonomic stress profile remains in the optimal green baseline zone.",
    ],
  };
}

export function runShowcaseSimilarity(): SimilarityResponse {
  return {
    similar_patients: [
      {
        cohort_id: "COHORT-A419",
        similarity_score: 0.94,
        shared_conditions: ["Borderline Systolic Trend", "Pre-Diabetic Marker"],
        treatment_outcomes: ["-9 mmHg systolic reduction over 6 weeks via sodium control + zone-2 cardio"],
      },
      {
        cohort_id: "COHORT-B802",
        similarity_score: 0.89,
        shared_conditions: ["Circadian Sleep Variance", "Elevated Resting HR"],
        treatment_outcomes: ["+14% HRV stability after consistent 7.5h sleep hygiene protocol"],
      },
      {
        cohort_id: "COHORT-C117",
        similarity_score: 0.85,
        shared_conditions: ["Metabolic Prevention", "Metformin 500mg"],
        treatment_outcomes: ["HbA1c normalized from 6.1% to 5.5% in 90 days"],
      },
    ],
    aggregated_recommendations: [
      "30 minutes daily zone-2 cardiovascular training (118–132 bpm target)",
      "Limit dietary sodium below 1,500 mg/day to flatten systolic peaks",
      "Maintain consistent sleep onset window (±30 min variance)",
    ],
  };
}

export function buildShowcaseClinicalSvgUrl(record: MedicalRecord): string {
  const safeTitle = record.title.replace(/[<>&"']/g, "");
  const safeProvider = (record.provider || "NexTwin Clinical Vault").replace(/[<>&"']/g, "");
  const safeDesc = (record.description || "Verified digital health record.").replace(/[<>&"']/g, "");
  const dateStr = new Date(record.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#020617"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" rx="16" fill="url(#bg)" stroke="#334155" stroke-width="2"/>
    <rect x="32" y="28" width="736" height="64" rx="12" fill="#1e293b"/>
    <text x="52" y="58" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#38bdf8">NEXTWIN CLINICAL REPORT</text>
    <text x="52" y="78" font-family="monospace" font-size="12" fill="#94a3b8">ENCRYPTED RECORD • VERIFIED DIGITAL TWIN VAULT</text>
    <text x="748" y="65" font-family="monospace" font-size="12" fill="#10b981" text-anchor="end">SIGNED ACCESS</text>

    <text x="48" y="132" font-family="system-ui, sans-serif" font-size="12" fill="#64748b">DOCUMENT TITLE</text>
    <text x="48" y="156" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#f8fafc">${safeTitle}</text>

    <text x="48" y="198" font-family="system-ui, sans-serif" font-size="12" fill="#64748b">ISSUING PROVIDER</text>
    <text x="48" y="220" font-family="system-ui, sans-serif" font-size="15" fill="#e2e8f0">${safeProvider}</text>

    <text x="420" y="198" font-family="system-ui, sans-serif" font-size="12" fill="#64748b">DATE RECORDED</text>
    <text x="420" y="220" font-family="system-ui, sans-serif" font-size="15" fill="#e2e8f0">${dateStr}</text>

    <rect x="48" y="250" width="704" height="140" rx="12" fill="#0b1120" stroke="#1e293b"/>
    <text x="68" y="280" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#a78bfa">CLINICAL FINDINGS &amp; NOTES</text>
    <foreignObject x="68" y="294" width="664" height="86">
      <div xmlns="http://www.w3.org/1999/xhtml" style="color:#cbd5e1;font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;">
        ${safeDesc}
      </div>
    </foreignObject>

    <rect x="48" y="416" width="704" height="64" rx="10" fill="#064e3b" fill-opacity="0.25" stroke="#10b981" stroke-opacity="0.35"/>
    <text x="68" y="444" font-family="monospace" font-size="12" fill="#34d399">INTEGRITY PROOF: SHA-256 + POLYGON DID ANCHORED</text>
    <text x="68" y="464" font-family="monospace" font-size="11" fill="#94a3b8">RECORD ID: ${record.id} | STATUS: AUTHENTICATED DELIVERY</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

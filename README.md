<div align="center">

# 🧬 NexTwin — Real-Time Digital Twin Healthcare Platform

**AI-Driven Predictive Health Monitoring • HIPAA-Aligned Private Medical Vault • P2P Telemedicine • Offline-First PWA**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-nextwin--health.vercel.app-00d4ff?style=for-the-badge&logo=vercel&logoColor=white)](https://nextwin-health.vercel.app)
[![Backend Tests](https://img.shields.io/badge/Django%20Tests-36%2F36%20Passing-10b981?style=for-the-badge&logo=pytest&logoColor=white)](#engineering-verification--security)
[![Hosting Cost](https://img.shields.io/badge/Cloud%20Hosting-%E2%82%B90%2Fmo%20Free%20Tier-8b5cf6?style=for-the-badge)](#architecture--deployment)

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Django](https://img.shields.io/badge/Django-5.0%20ASGI-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-AI%20Engine-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon%20Serverless-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Private%20Media-3448C5?style=flat-square&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Polygon](https://img.shields.io/badge/Web3-Polygon%20Amoy%20DID-8247E5?style=flat-square&logo=polygon&logoColor=white)](https://polygon.technology/)

### 👉 **[Launch Interactive Live Demo → `nextwin-health.vercel.app`](https://nextwin-health.vercel.app)**

*(Instant recruiter showcase mode enabled on Vercel — no sign-up wall, zero cold-start latency. Full Django + PostgreSQL + Cloudinary stack runs locally or via Render + Neon.)*

</div>

---

## 🎯 Why We Built NexTwin

Traditional patient portals are passive repositories of fragmented PDFs and delayed lab reports. **NexTwin** transforms clinical data into a continuously synchronized **Patient Digital Twin** that monitors vitals in real time, simulates preventive lifestyle/treatment outcomes before intervention, protects medical files behind zero-trust authenticated delivery, and continues working even in low-connectivity rural clinics via an offline-first PWA.

---

## 📸 Product Walkthrough

<table>
  <tr>
    <td width="50%" align="center">
      <strong>1. Digital Twin Overview &amp; Live Biometrics</strong><br />
      <img src="docs/screenshots/01-overview-dashboard.png" alt="NexTwin Overview Dashboard" width="100%" />
      <sub>Real-time canvas Digital Twin visualization, 85/100 Vitality Index, multi-condition risk scoring, 6-metric telemetry cards, and 24-hour Vitals Holochart.</sub>
    </td>
    <td width="50%" align="center">
      <strong>2. Causal AI Treatment Simulator</strong><br />
      <img src="docs/screenshots/02-treatment-simulator.png" alt="AI Treatment Simulator" width="100%" />
      <sub>Interactive what-if intervention modeling (exercise, sodium control, sleep, adherence) computing projected risk deltas and physiological responses in real time.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>3. Authenticated Medical Vault &amp; Preview</strong><br />
      <img src="docs/screenshots/03-medical-records-vault.png" alt="Medical Records Clinical Preview" width="100%" />
      <sub>Private Cloudinary <code>type="authenticated"</code> assets served via HMAC-SHA time-limited signed URLs and chunked Django proxy streaming with doctor-patient RBAC.</sub>
    </td>
    <td width="50%" align="center">
      <strong>4. Geospatial Health Intelligence</strong><br />
      <img src="docs/screenshots/04-geospatial-intelligence.png" alt="Geospatial Health Intelligence" width="100%" />
      <sub>Location-aware AQI &amp; heat-index risk scoring, nearby cardiac/diagnostic facilities with distance &amp; ETA, and automated emergency routing.</sub>
    </td>
  </tr>
</table>

---

## ⚡ Key Engineering Highlights

| Pillar | What Was Engineered | Impact &amp; Safeguards |
| :--- | :--- | :--- |
| **🔐 Private Medical Media Pipeline** | Implemented `CloudinaryMediaService` uploading raw PDFs/DICOMs &amp; imaging as `type="authenticated"`, generating HMAC-SHA time-limited `private_download_url` links paired with an authenticated `/api/records/<id>/content/` chunked `StreamingHttpResponse` proxy. | Eliminates public bucket exposure and `deny / ACL` CDN errors while enforcing patient ownership, active doctor-patient consent, and orphan rollback cleanup on DB errors. |
| **📡 Real-Time Telemetry &amp; P2P Video** | Built **Django Channels 4 (Daphne ASGI)** WebSocket consumers with JWT query-string authentication and consultation room authorization alongside peer-to-peer **WebRTC** signaling. | Streams biometric updates &amp; anomaly alerts cleanly while keeping 100% of sensitive consultation audio/video streams peer-to-peer off application servers. |
| **🧠 Authenticated AI Bridge &amp; Twin Engine** | Architected a **FastAPI** AI microservice (`ai_engine/`) behind an authenticated Django gateway (`ai_bridge/` &amp; `geospatial/`) secured via server-to-server `X-Internal-Token` verification. | Supports predictive GNN/Transformer risk scoring with deterministic physiological baseline fallbacks, What-If simulations, AI Clinical Scribe, Behavioral HRV/stress analysis, and Cohort Similarity matching. |
| **📶 Offline-First PWA &amp; Web3 Vault** | Integrated **IndexedDB (`idb`)** offline biometric/symptom queues with Service Worker background sync (`next-pwa`), plus `NexTwinAccess.sol` smart contracts (`wagmi` + `viem` on Polygon Amoy). | Ensures uninterrupted clinical logging in low-connectivity rural clinics and cryptographic patient-owned access consent records. |
| **💸 Zero-Cost Cloud Architecture** | Resolved Next.js 16 / React 19 peer dependency conflicts, upgraded to Next.js 16.5.0, eliminated static-prerender env traps, and wired Neon Serverless PostgreSQL + Render ASGI + Vercel Showcase deployment. | Runs live interactive recruiter showcase permanently at **₹0/month** with zero 30-day DB expiry traps and zero credit card requirement. |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U["Patient / Doctor<br/>(Next.js 16 + PWA)"] -->|HTTPS / JWT| FE["Frontend Web App<br/>(Vercel Edge)"]
    U <-->|WebRTC P2P| U
    FE <-->|REST &amp; WSS| DJ["Django 5 + Daphne ASGI<br/>(Auth, RBAC, Media Proxy, AI Bridge)"]
    DJ <-->|psycopg SSL| DB[("Neon Serverless<br/>PostgreSQL")]
    DJ -->|HMAC Signed Download &amp; Stream| CLD[("Cloudinary<br/>Authenticated Vault")]
    DJ <-->|Channel Layer| RED[("Redis / InMemory<br/>Channels")]
    DJ -->|X-Internal-Token| AI["FastAPI AI Engine<br/>(Simulations, Risk, Scribe, Geo)"]
    U -.->|Offline Sync| IDB[("IndexedDB<br/>Local Queue")]
    U -.->|Consent Proofs| POLY["Polygon Amoy<br/>NexTwinAccess.sol"]
```

---

## 🗂️ Repository Structure

```text
NEXTWIN_v1/
├── frontend/                   # Next.js 16.5 (App Router), React 19, TypeScript, Tailwind CSS
│   ├── src/app/                # Dashboard (/), Auth (/login, /register), Metadata & PWA setup
│   ├── src/components/         # Canvas Digital Twin, Simulator, Records Vault, Geo, Behavioral, MediBook
│   ├── src/lib/                # API client w/ JWT refresh, Showcase Mode, IndexedDB, Web3 Wagmi config
│   └── worker/                 # Custom Service Worker offline background sync
├── backend/                    # Django 5 + DRF + SimpleJWT + Channels (Daphne ASGI)
│   ├── accounts/               # Custom User model (patient/doctor/admin), JWT auth, Cloudinary avatars
│   ├── records/                # MedicalRecord, Consultation, Consent, CloudinaryMediaService & proxy view
│   ├── vitals/                 # Vitals CRUD, WebSockets, DigitalTwin state, What-If simulator, Voice log
│   ├── ai_bridge/              # Authenticated Django gateway to FastAPI with internal token & baselines
│   ├── geospatial/             # Location environmental risk, behavioral & cohort similarity proxies
│   ├── communication/          # P2P consultation WebRTC signaling gateway & access tests
│   └── alerts/                 # Real-time anomaly thresholds & acknowledgment workflows
├── ai_engine/                  # FastAPI microservice (GNN, Transformer, Causal Sim, Scribe, Geo, Cohort)
├── blockchain/                 # Solidity consent smart contracts (NexTwinAccess.sol)
├── docs/screenshots/           # Live verified screenshots from production deployment
├── LOCAL_DEVELOPMENT.md        # Step-by-step guide to run the entire multi-service stack locally
├── DEPLOYMENT.md               # ₹0 production blueprint (Vercel + Render + Neon + Cloudinary)
├── render.yaml                 # Render web service configuration for Django ASGI & FastAPI AI Engine
└── .env.example                # Safe environment variable reference template
```

---

## 🧪 Engineering Verification &amp; Security

All core modules and deployment invariants are verified via automated checks and live end-to-end inspection:

- **Backend Automated Test Suite (`36 / 36 Passing`):**
  ```powershell
  python backend/manage.py test ai_bridge accounts records communication
  ```
  - **Authentication &amp; Isolation:** JWT token creation/refresh validation, strict rejection of unauthenticated (`401`) and unauthorized stranger (`403`) requests across medical records and AI endpoints.
  - **Cloudinary Private Media Delivery:** File magic-byte/size validation, `private_download_url` HMAC signing for `raw/authenticated` PDFs, `/api/records/<id>/content/` proxy streaming, database failure orphan asset cleanup, and 502/503 failure handling.
  - **Django System &amp; Migration Checks:** `manage.py check` clean across both `medgenie.settings` and `nexttwin.settings`; `makemigrations --check --dry-run` reports zero drift.
- **Frontend Production Verification:**
  - `npx tsc --noEmit`: **0 TypeScript errors**.
  - `npm run build`: **Next.js 16.5.0 Turbopack** static/SSR bundle compiled cleanly.
  - **Live Deployment E2E Check (`https://nextwin-health.vercel.app`):** Verified HTTP `200`, 0 console errors, 0 failed network requests across Dashboard Overview, Treatment Simulator risk updates, Clinical Report preview modal, and GeoHealth view.

---

## 🚀 Quick Start

### 1. View the Live Showcase (Zero Setup)
Open **[https://nextwin-health.vercel.app](https://nextwin-health.vercel.app)** directly in your browser.

### 2. Run the Full Multi-Tier Stack Locally
Follow the complete step-by-step instructions in **[`LOCAL_DEVELOPMENT.md`](LOCAL_DEVELOPMENT.md)**:
```bash
# 1. Backend (Django ASGI — Port 8000)
cd backend && python -m venv venv && pip install -r requirements.txt
python manage.py migrate && python manage.py runserver 8000

# 2. AI Engine (FastAPI — Port 8100)
cd ai_engine && pip install -r requirements.txt && python server.py

# 3. Frontend (Next.js — Port 3000)
cd frontend && npm install && npm run dev
```

For full cloud provisioning instructions (Vercel + Render + Neon Serverless PostgreSQL + Cloudinary), see **[`DEPLOYMENT.md`](DEPLOYMENT.md)**.

---

<div align="center">

Built by **Mudit Joshi (`@FL4K1`)** &amp; Contributors • Healthcare Digital Twin Architecture

</div>

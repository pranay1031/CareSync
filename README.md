# CareSync — SLA-Driven Clinical Care Orchestration Platform on ServiceNow

![ServiceNow](https://img.shields.io/badge/Platform-ServiceNow%20App%20Engine%20Studio-81B5A1?style=for-the-badge&logo=servicenow&logoColor=white)
![Scope](https://img.shields.io/badge/App%20Scope-x__snc__caresync__1-0A3D62?style=for-the-badge)
![Version](https://img.shields.io/badge/Release-v1.0.0-14A098?style=for-the-badge)
![Security](https://img.shields.io/badge/Security-GlideRecordSecure%20%26%20ACL%20Hardened-27AE60?style=for-the-badge)
![Privacy](https://img.shields.io/badge/Compliance-DPDP%20Act%20(2023)%20Aligned-2C3E50?style=for-the-badge)

> **Every clinical handoff becomes a timed, trackable, accountable task — never a phone call, never a sticky note.**

Built for **SNU HackNow India 2026** (App Engine Studio · Healthcare Track) by **Team Abhimanyu** (Aditya University), **CareSync** replaces fragmented hospital phone relays and paper nursing notes with a unified **Care Orchestration Engine** on ServiceNow—combining AI-assisted bedside dictation, predictive bed bottleneck intelligence, barcode-verified medication safety, and DPDP-compliant family status updates.

---

## Why CareSync? (Clinical & Hospital-Economics Problem)

In multi-specialty hospitals, a single post-operative cardiac patient requires dozens of cross-departmental handoffs across surgery, ICU nursing, pharmacy, physiotherapy, radiology, and dietetics. Manual coordination creates measurable clinical and financial risk:

| Impact Dimension | Healthcare Benchmark | CareSync Target |
| :--- | :--- | :--- |
| **Handoff Error Rate** | **80%** of serious medical errors occur during patient handoffs *(The Joint Commission)* | Structured, SLA-tracked `Clinical Task` records in `< 60s` |
| **Nursing Capacity Lost** | **35%** of a nurse's shift (~3 hrs / 8-hr shift) lost to manual coordination | Voice-to-task bedside dictation & automated department routing |
| **Bed Turnover Economics** | **INR 15,000–25,000** average bed-day value delayed by discharge bottlenecks | Dynamic `Bed Management` ETA & cross-department bottleneck attribution |
| **Ward Interruptions** | Frequent non-clinical family status inquiries pulling nurses from care | ACL- and guardrail-scoped **Family Voice AI Agent** |

---

## Core Architecture: One Shared Engine

CareSync avoids disconnected point tools by anchoring every workflow to a **single 5-table relational core** (`x_snc_caresync_1`) inside ServiceNow:

```mermaid
flowchart LR
    subgraph Entry["Service Portal (/caresync1) & Channels"]
        P1["Doctor Command Center<br/>(caresync_doctor_welcome)"]
        P2["Bedside Handoff Producer<br/>+ Web Speech Mic"]
        P3["Predictive Bed Board<br/>(caresynnc-bed-board)"]
        P4["Webcam Barcode Scanner<br/>(html5-qrcode)"]
        P5["Family Voice Agent<br/>(AI Agent / Virtual Agent)"]
    end

    subgraph Engine["ServiceNow Care Orchestration Engine (x_snc_caresync_1)"]
        BR1["Business Rule: Bedside Handoff Parsing<br/>(Rules Engine + GenAI Fallback)"]
        BR2["Business Rule: Predictive Bed Intelligence<br/>(Dynamic ETA & Bottleneck Attribution)"]
        FD["Flow Designer<br/>(Bedside Handoff Processing)"]
        SLA["SLA Engine<br/>(CareSync Bedside Handoff)"]
        DB[("5 Core Custom Tables<br/>Patient · Care Plan · Clinical Task<br/>Bed Management · MAR")]
    end

    subgraph External["AI & Voice Calling Goal"]
        GEM["Google Gemini REST API<br/>(GeminiClinicalTaskParser / CareSyncGemini)"]
        VCA["Feature Goal: Voice Calling Agent<br/>(Twilio / PBX IVR + Telugu/English Outreach)"]
    end

    P1 & P2 & P3 & P4 & P5 --> BR1 & FD & DB
    BR1 --> DB
    DB --> BR2 --> DB
    DB --> SLA
    FD & BR1 --> GEM
    SLA -.-> VCA
```

> Deep dive: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) · [`SECURITY.md`](SECURITY.md)

---

## Technical Highlights (For ServiceNow Engineering Review)

Every artifact in [`src/`](src/) is extracted directly from the deployable Remote Update Set (`CareSync-1` v1.0.0) for transparent code review:

### 1. Resilient Bedside Handoff Parsing (AI + Deterministic Rules Fallback)
- **Entry Point**: [`Bedside Handoff Quick Entry`](src/catalog-items/Bedside_Handoff_Quick_Entry.md) Record Producer + [`voice_input_mic`](src/service-portal/widgets/voice-input-mic/) (Web Speech API widget) & [`voice_input_mic_macro.xml`](src/ui-macros/voice_input_mic_macro.xml) (native Jelly UI Macro).
- **Server-Side Orchestration**: [`CareSync_Bedside_Handoff_Parsing.js`](src/business-rules/CareSync_Bedside_Handoff_Parsing.js) (`before` Business Rule on `x_snc_caresync_1_clinical_task`) deterministically classifies department (`Pharmacy`, `Radiology`, `Dietetics`, `Physiotherapy`, `General Nursing`), sets priority (`1 - Critical` vs. `2 - High`), computes scheduled dose timestamps, auto-generates medication barcode IDs (`MED-PAR-500MG-xxxx`), and invokes `sn_fd.FlowAPI.getRunner().action('sn_generative_ai.generic_prompt')` inside a fault-tolerant `try/catch` block.
- **Structured LLM Parser**: [`GeminiClinicalTaskParser.js`](src/script-includes/GeminiClinicalTaskParser.js) queries Gemini (`RESTMessageV2` with `x-goog-api-key` header transport) to return strict JSON (`task_type`, `assigned_dept`, `priority`, `medication_name`, `ai_confidence`).

### 2. Predictive Bed Intelligence & Cross-Department Bottleneck Attribution
- **Server-Side Logic**: [`CareSync_Update_Predictive_Bed_Intelli.js`](src/business-rules/CareSync_Update_Predictive_Bed_Intelli.js) (`after` Business Rule on `x_snc_caresync_1_clinical_task`) aggregates all open tasks (`state != 3`) per patient, applies department turnaround heuristics (`Pharmacy: 1h`, `Physiotherapy: 2h`, `Radiology: 3h`), and dynamically updates `x_snc_caresync_1_bed_management`:
  - Clears `bottleneck_flag` and predicts `+30 min` (`Physician Sign-Off`, `95%` confidence) when all clinical tasks close.
  - Flags `bottleneck_flag = true`, calculates dynamic confidence (`60–90%`), and attributes delays to specific `bottleneck_department` queues.
- **Live Portal UI**: [`caresync-bed-board`](src/service-portal/widgets/caresynnc-bed-board/) renders a real-time color-coded ICU bed grid (`Available`, `Bottleneck`, `Occupied`).

### 3. Security-First Design & DPDP Act (2023) Privacy Guardrails
- **ACL-Enforced Portal Queries**: All 6 data-reading Service Portal widget server scripts use **`GlideRecordSecure`** (enforcing `sys_security_acl` rules for the authenticated user), and all 9 widgets and 6 portal pages enforce **`public = false`**.
- **Credential Hygiene**: All API keys are sanitized from version control (`YOUR_GEMINI_API_KEY_HERE`) and transmitted strictly via HTTP headers (`x-goog-api-key`), never query strings.
- **AI Privacy Guardrails (`CareSync Family Voice Agent`)**: Configured in `sn_aia_agent` to intercept restricted clinical keywords (`diagnosis`, `vitals`, `lab results`, `blood pressure`, `medication details`, `doctor notes`), redirect clinical inquiries to hospital duty staff, and expose only doctor-approved Care Plan status fields (`is_doctor_approved`, `family_status_update`, `next_update_time`).
- **Role-Aware Assistant**: [`CareSyncGemini.js`](src/script-includes/CareSyncGemini.js) injects caller role & patient context while enforcing 10 strict clinical safety and multi-language response rules.
- **Access Control**: 10 scoped roles (`doctor`, `nurse`, `patient`, `family`, `admin`, and table roles) enforced across 24 `sys_security_acl` records plus `consent_dpdp` tracking on `x_snc_caresync_1_patient`.

> Full security audit & compliance details: [`SECURITY.md`](SECURITY.md)

### 4. Custom Service Portal (`/caresync1`) & Bedside Barcode Verification
- **9 Custom Widgets** & **6 Portal Pages** ([`portal-config.md`](src/service-portal/portal-config.md)):
  - [`caresync-doctor-welcome`](src/service-portal/widgets/caresync-doctor-welcome/) — Live clinical command center KPIs & real-time shift clock
  - [`caresync-live-patients`](src/service-portal/widgets/caresync-live-patients/) & [`caresync-patient-details`](src/service-portal/widgets/caresync-patient-details/) — Searchable directory and drill-down clinical view
  - [`caresync-analytics-dashboard`](src/service-portal/widgets/caresync-analytics-dashboard/) — Hospital operational telemetry across patients, tasks, SLA breaches, beds, and MAR
  - [`webcam-barcode-scanner`](src/service-portal/widgets/webcam-barcode-scanner/) — Client-side `Html5QrcodeScanner` + Web Audio confirmation beep resolving Patient (`PAT...`) and Task records
  - [`voice-agent-poc`](src/service-portal/widgets/voice-agent-poc/) — Browser Speech-to-Text + `speechSynthesis` TTS prototype

---

## Feature Goals: Voice Calling Agent

A flagship next-stage goal for CareSync is the **Voice Calling Agent**—extending our existing browser voice capture and `CareSync Family Voice Agent` into automated outbound hospital telephony:

- **Automated SLA & Medication Escalation Calls**: When a critical handoff breaches its SLA, a barcode check mismatches, or a medication dose window is missed, the escalation engine places an automated voice call via **Twilio or Hospital PBX IVR** to the charge nurse or administrator with **DTMF acknowledgement** (`Press 1 to confirm`), automatically re-escalating if unacknowledged.
- **Multilingual AI Voice Call Agent (Telugu & English)**: Automatically calls patients in **Telugu and English** for appointment reminders, scheduled medication alerts, and post-discharge symptom check-ins, saving structured call transcripts directly inside ServiceNow.
- **Smart Call Escalation**: Detects unanswered calls or high-risk symptom responses during patient outreach and routes follow-up tasks directly to on-duty clinical staff.

---

## Capability Status: Implemented vs. Feature Goals

| Capability | Status in `CareSync-1` v1.0.0 Update Set | Implementation Artifacts |
| :--- | :--- | :--- |
| **Core Data Model & RBAC** | **Implemented** | 5 custom tables, 86 dictionary fields, 10 roles, 24 ACLs |
| **Cap 01 · Bedside Handoff in 60s** | **Implemented** | Record Producer, Speech Mic Widget/Macro, Handoff Parsing BR, Flow Designer flow, `GeminiClinicalTaskParser`, 60s SLA definition |
| **Cap 02 · Predictive Bed Intelligence** | **Implemented** | Predictive Bed Intelligence BR, `x_snc_caresync_1_bed_management` fields, `caresynnc-bed-board` widget |
| **Cap 03 · Family Voice Agent (DPDP-Aligned)** | **Implemented** | `CareSync Family Voice Agent` (`sn_aia_agent`), `CareSyncGemini` Script Include, Virtual Agent topics, `voice_agent_poc` |
| **Cap 04 & 05 · Medication Safety & MAR Tracking** | **Implemented (Core + Scanner)** | `x_snc_caresync_1_medication_administration_record` table, `webcam-barcode-scanner` widget, auto-generated `barcode_scan_id` |
| **Cap 06 · Voice Calling Agent (Telephony / IVR & Multilingual Calls)** | **Feature Goal** | Telephony/PBX IVR escalation with DTMF ack & Telugu/English AI patient calling ([`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)) |
| **Cap 07 · Live SLA Breach Ticker (INR Cost Counter)** | **Feature Goal (Schema Ready)** | `economic_loss` & `breach_duration` fields provisioned on `x_snc_caresync_1_clinical_task`; live portal ticker UI planned |

---

## Repository Structure

```text
CareSync/
├── README.md                                  # Project overview & engineering showcase
├── SECURITY.md                                # Security audit, credential sanitization & DPDP Act (2023) policy
├── update-set/
│   └── sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml  # Deployable ServiceNow Update Set (sanitized & hardened)
├── src/
│   ├── script-includes/                       # CareSyncGemini.js, GeminiClinicalTaskParser.js
│   ├── business-rules/                        # Bedside Handoff Parsing & Predictive Bed Intelligence
│   ├── service-portal/                        # Portal config & 9 extracted SP widgets (HTML/CSS/Client/Server)
│   ├── catalog-items/                         # Bedside Handoff Quick Entry Record Producer
│   ├── ui-macros/                             # Native Jelly Web Speech dictation macro
│   └── automation-and-ai/                     # Flow Designer, Now Assist, AI Agent, Virtual Agent, SLA & ACL specs
└── docs/
    ├── ARCHITECTURE.md                        # 4-layer architecture, AI fallback chain & Voice Calling Agent goal
    ├── DATA_MODEL.md                          # ER diagram & full schema reference for 5 custom tables
    ├── DEPLOYMENT.md                          # Step-by-step ServiceNow PDI import & configuration guide
    └── PROJECT_SUBMISSION_SUMMARY.md          # SNU HackNow India 2026 Idea Submission brief
```

---

## Quick-Start Deployment (ServiceNow PDI)

1. **Import Update Set**: In ServiceNow, navigate to **System Update Sets > Retrieved Update Sets > Import Update Set from XML** and upload [`update-set/sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml`](update-set/sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml).
2. **Preview & Commit**: Click **Preview Update Set**, resolve any notices, and click **Commit Update Set**.
3. **Configure API Key** *(sanitized for security)*: Update System Property `x_snc_caresync_1.caresync.gemini.api_key` and the `x-goog-api-key` header on REST Message **`chatbot api`**.
4. **Verify & Launch**: Confirm the `CareSync Bedside Handoff` SLA table target and open `https://<instance>.service-now.com/caresync1`.

> Full checklist & smoke-test instructions: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

---

## Team Abhimanyu — Aditya University

| Member | Role | Ownership |
| :--- | :--- | :--- |
| **Devadula Rohit** | Team Lead & Solution Architect | Architecture design, coordination, documentation, SLA Breach Ticker narrative |
| **Meesala Vamsi** | ServiceNow Workflow Developer | Flow Designer workflows, Business Rules, SLA policies, escalation & medication tracking |
| **Avala Sai** | Integration Developer | Now Assist / Gemini integration, Family Voice AI Agent & Voice Calling Agent roadmap |
| **Chittemreddy Pranay** | UI/UX & Service Portal Developer | Service Portal (`/caresync1`), Clinical Dashboards, Analytics, Barcode & Voice UI |

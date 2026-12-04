# CareSync Architecture (`x_snc_caresync_1`)

CareSync is engineered on a **4-layer ServiceNow architecture** centered on a single **Care Orchestration Engine** (`Patient`, `Care Plan`, `Clinical Task`, `Bed Management`, `Medication Administration Record`). Every clinical capability reuses the same tables, rules, SLA policies, and audit trails rather than introducing fragmented point solutions.

---

## Layered Architecture

```mermaid
flowchart TB
    subgraph L1["Layer 1 · User Entry Points (Service Portal /caresync1)"]
        A1["Doctor Command Center<br/>(caresync_doctor_welcome)"]
        A2["Bedside Handoff Quick Entry<br/>(Record Producer + Web Speech Mic)"]
        A3["Predictive Bed Board<br/>(caresynnc-bed-board)"]
        A4["Barcode / QR Scanner<br/>(webcam-barcode-scanner)"]
        A5["Voice & Virtual Agents<br/>(CareSync Family Voice Agent / Voice POC)"]
    end

    subgraph L2["Layer 2 · ServiceNow Automation & AI"]
        B1["Flow Designer<br/>(CareSync - Bedside Handoff Processing)"]
        B2["Business Rules<br/>(Handoff Parsing & Predictive Bed Intel)"]
        B3["Script Includes<br/>(GeminiClinicalTaskParser, CareSyncGemini)"]
        B4["SLA Policies & Escalation Engine<br/>(CareSync Bedside Handoff)"]
        B5["AI Agent & Now Assist<br/>(CareSync Family Voice Agent + GenAI Fallback)"]
    end

    subgraph L3["Layer 3 · Care Orchestration Engine (Shared Core)"]
        C1[("x_snc_caresync_1_patient")]
        C2[("x_snc_caresync_1_care_plan")]
        C3[("x_snc_caresync_1_clinical_task")]
        C4[("x_snc_caresync_1_bed_management")]
        C5[("x_snc_caresync_1_medication_administration_record")]
    end

    subgraph L4["Layer 4 · External Services, Voice & Hardware Adapters"]
        D1["Google Gemini REST API<br/>(generativelanguage.googleapis.com)"]
        D2["Browser Web Speech API &<br/>Html5QrcodeScanner"]
        D3["Feature Goal · Voice Calling Agent<br/>(Twilio / Hospital PBX IVR + DTMF)"]
    end

    L1 --> L2
    L2 --> L3
    L2 --> L4
```

---

## Key Architectural Patterns

### 1. Resilient AI + Deterministic Fallback Chain (Zero-Downtime Clinical Routing)
Clinical workflows cannot fail if an external LLM endpoint times out. `CareSync - Bedside Handoff Parsing` (`before` Business Rule on `x_snc_caresync_1_clinical_task`) implements a multi-tier routing strategy:
1. **Tier 1 — Deterministic Rules Engine**: Immediately parses `urgency_reason` to classify department (`Pharmacy`, `Radiology`, `Dietetics`, `Physiotherapy`, `General Nursing`), `task_type`, `priority` (`1 - Critical` for STAT/urgent/post-op vs. `2 - High`), `dose_scheduled_time`, and generates a `barcode_scan_id` for medication tasks.
2. **Tier 2 — Native ServiceNow GenAI Controller**: Invokes `sn_fd.FlowAPI.getRunner().action('sn_generative_ai.generic_prompt').inForeground()` inside a `try/catch` block. If unavailable or unconfigured on the instance, execution logs a fallback notice and proceeds without blocking record insertion.
3. **Tier 3 — Structured Gemini Parser (`GeminiClinicalTaskParser`)**: Dedicated Script Include calling Gemini `generateContent` (with `x-goog-api-key` header transport) to return strict JSON (`task_type`, `assigned_dept`, `priority`, `medication_name`, `ai_confidence`).

### 2. Real-Time Predictive Bed Intelligence & Bottleneck Attribution
Instead of static bed occupancy counts, the `after` Business Rule `CareSync - Update Predictive Bed Intelli` triggers whenever a `Clinical Task` changes:
- Queries all non-closed (`state != 3`) `Clinical Task` records for `current.patient`.
- Maps pending departments to expected turnaround buffers (`Pharmacy: 1h`, `Physiotherapy: 2h`, `Radiology: 3h`, default `1h`).
- **If `openTaskCount === 0`**: Marks `prediction_available = true`, sets ETA to `+30 minutes` (`Physician Sign-Off`), confidence `95%`, and clears `bottleneck_flag`.
- **If `openTaskCount > 0`**: Sets `prediction_available = false`, sets `bottleneck_flag = true`, calculates dynamic confidence `Math.max(60, 90 - (openTaskCount * 10))`, and populates `bottleneck_department` with the exact blocking departments so administrators know *where* to intervene.

### 3. Feature Goal: Voice Calling Agent
Building on the browser Speech-to-Text (`voice_input_mic`, `voice_agent_poc`) and `CareSync Family Voice Agent` foundations already in the platform, the **Voice Calling Agent** feature goal introduces automated outbound telephony:
- **Critical Alert & SLA Escalation Calls**: Triggers automated IVR calls (via Twilio / hospital PBX) for charge-nurse and administrator escalations when a handoff SLA breaches, a medication barcode mismatches, or a scheduled dose is missed, requiring **DTMF acknowledgement** (`Press 1 to acknowledge`) with automatic re-escalation on non-response.
- **Multilingual Patient Outreach (Telugu & English)**: Automated outbound AI voice calls for appointment reminders, medication adherence alerts, and post-discharge symptom collection, storing call transcripts directly against ServiceNow patient/task records.

### 4. DPDP Act (2023) Safe-Field Scoping & ACL Enforcement
- All Service Portal data widgets use `GlideRecordSecure` with `public = false` so ServiceNow `sys_security_acl` permissions are strictly enforced per authenticated user.
- `CareSync Family Voice Agent` (`sn_aia_agent`) rejects and redirects queries containing clinical keywords (`diagnosis`, `vitals`, `lab results`, `blood pressure`, `medication details`, `doctor notes`), reading only `is_doctor_approved`, `family_status_update`, and `next_update_time` from `x_snc_caresync_1_care_plan`.
- Paired with `CareSyncGemini.ask(userQuestion, role, patientContext)`, which injects the caller's ServiceNow role and enforces 10 clinical safety rules.

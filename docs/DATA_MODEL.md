# CareSync Data Model (`x_snc_caresync_1`)

CareSync is architected around a unified **5-table relational backbone** inside the `x_snc_caresync_1` application scope. Rather than duplicating infrastructure across modules, every capability reads from and writes to this shared Care Orchestration Engine.

## Entity Relationship Diagram

```mermaid
erDiagram
    PATIENT ||--o{ CARE_PLAN : "has"
    PATIENT ||--o| BED_MANAGEMENT : "assigned to"
    PATIENT ||--o{ CLINICAL_TASK : "receives"
    PATIENT ||--o{ MEDICATION_ADMINISTRATION_RECORD : "prescribed"
    CARE_PLAN ||--o{ CLINICAL_TASK : "governs"
    CLINICAL_TASK ||--o{ MEDICATION_ADMINISTRATION_RECORD : "triggers"
```

---

## Custom Tables (`sys_db_object`)

### 1. Patient (`x_snc_caresync_1_patient`)
Stores master patient demographics, admission metadata, FHIR R4 linkage, barcode ID, and DPDP consent. Auto-numbered with prefix **`PAT`** (7 digits via `sys_number`).

| Column Name | Label | Type | Notes / Choices |
| :--- | :--- | :--- | :--- |
| `number` | Number | `string` | Auto-generated (`PAT0000001`) |
| `patient_name` | Patient Name | `string` | Display name |
| `u_fhir_patient_id` | FHIR Patient ID | `string` | External HL7 FHIR R4 patient identifier (`FHIREmrClient`) |
| `age` | Age | `integer` | Patient age |
| `gender` | Gender | `choice` | `Male`, `Female`, `Others` |
| `blood_group` | Blood Group | `choice` | `A`, `A-`, `B`, `B-`, `AB`, `AB-`, `O`, `O-` |
| `department` | Department | `choice` | `Cardiology`, `ICU`, `General Ward` |
| `diagnosis` | Diagnosis | `string` | Primary clinical diagnosis |
| `allergies` | Allergies | `string` | Known patient allergies |
| `room_number` | Room Number | `string` | Assigned hospital room |
| `bed_id` | Bed ID | `reference` | References `x_snc_caresync_1_bed_management` |
| `care_plan` | Care Plan | `reference` | References `x_snc_caresync_1_care_plan` |
| `admission_date` | Admission Date | `glide_date_time` | Admission timestamp |
| `phone_number` | Phone Number | `phone_number_e164` | E.164 formatted contact |
| `emergency_contact` | Emergency Contact | `string` | Next-of-kin / emergency contact |
| `barcode` | Barcode | `html` | Printable wristband barcode markup |
| `consent_dpdp` | DPDP Consent | `boolean` | Consent flag aligned with DPDP Act (2023) |
| `priority` | Priority | `choice` | `Low`, `Medium`, `High` |
| `assigned_to` | Assigned to | `reference` | References `sys_user` |
| `appointment_type` | Appointment Type | `choice` | `OP Appointment`, `Follow-up`, `Consultation`, `Emergency` |
| `appointment_status` | Appointment Status | `choice` | `Booked`, `Completed`, `Cancelled`, `Rescheduled` |
| `appointment_date` | Appointment Date | `glide_date` | Scheduled date |
| `appointment_time` | Appointment Time | `string` | Scheduled time slot |
| `appointment_reason` | Appointment Reason | `string` | Reason for visit |
| `active` | Active | `boolean` | Active inpatient status |

---

### 2. Care Plan (`x_snc_caresync_1_care_plan`)
Tracks clinical recovery milestones, expected discharge window, and doctor-approved non-sensitive status updates exposed to the Family Voice AI Agent.

| Column Name | Label | Type | Notes / Choices |
| :--- | :--- | :--- | :--- |
| `patient` | Patient | `reference` | References `x_snc_caresync_1_patient` |
| `plan_type` | Plan Type | `choice` | `Post-Op Cardiac`, `General Recovery`, `ICU Step-down` |
| `plan_status` | Plan Status | `choice` | `Active`, `In Recovery`, `Pending Discharge`, `Closed` |
| `start_date` | Start Date | `glide_date_time` | Care plan start |
| `expected_discharge` | Expected Discharge | `glide_date_time` | Target discharge timestamp |
| `total_milestones` | Total Milestones | `integer` | Total care plan steps |
| `current_milestones` | Current Milestones | `integer` | Completed milestones count |
| `is_doctor_approved` | Is Doctor Approved | `boolean` | Gatekeeper flag for Family Voice exposure |
| `family_status_update` | Family Status Update | `string_full_utf8` | Non-sensitive, doctor-approved summary for families |
| `next_update_time` | Next Update Time | `glide_date_time` | Scheduled next status update |

---

### 3. Clinical Task (`x_snc_caresync_1_clinical_task`)
The core unit of work for bedside handoffs, medication schedules, diagnostics, and escalations.

| Column Name | Label | Type | Notes / Choices |
| :--- | :--- | :--- | :--- |
| `patient` | Patient | `reference` | References `x_snc_caresync_1_patient` |
| `care_plan` | Care Plan | `reference` | References `x_snc_caresync_1_care_plan` |
| `task_type` | Task Type | `choice` | `Bedside Handoff`, `Medication Administration`, `Diagnostic Test`, `Dietary Order` |
| `capability_source` | Capability Source | `choice` | `Medication Safety Loop`, `Bed Intelligence`, `Bedside Handoff` |
| `priority` | Priority | `choice` | `1 - Critical`, `2 - High`, `3 - Moderate`, `4 - Low` |
| `assigned_dept` | Assigned Dept | `string` | `Pharmacy`, `Radiology`, `Dietetics`, `Physiotherapy`, `General Nursing` |
| `assigned_user` | Assigned User | `reference` | References `sys_user` |
| `administering_nurse` | Administering Nurse | `reference` | References `sys_user` |
| `u_assigned_doctor` | Assigned Doctor | `string` | Attending physician ID/username |
| `urgency_reason` | Urgency Reason | `string` | Dictated / quick-entry clinical instruction text |
| `medication_name` | Medication Name | `string` | Extracted medication order |
| `barcode_scan_id` | Barcode Scan ID | `string` | Auto-generated or scanned tracking ID (e.g., `MED-PAR-500MG-xxxx`) |
| `dose_scheduled_time` | Dose Scheduled Time | `glide_date_time` | Scheduled administration time |
| `dose_administered_time` | Dose Administered Time | `glide_date_time` | Actual administration timestamp |
| `sla_breached` | SLA Breached | `boolean` | True when SLA window is crossed |
| `breach_duration` | Breach Duration | `integer` | Seconds/minutes elapsed past SLA |
| `economic_loss` | Economic Loss | `currency` | Real-time INR cost attributed to delay |
| `escalation_level` | Escalation Level | `choice` | `Level-1`, `Level-2`, `Level-3` |
| `escalation_reason` | Escalation Reason | `string` | Reason logged for escalation |

---

### 4. Bed Management (`x_snc_caresync_1_bed_management`)
Real-time bed occupancy, predicted availability windows, confidence scores, and cross-department bottleneck attribution.

| Column Name | Label | Type | Notes / Choices |
| :--- | :--- | :--- | :--- |
| `bed_number` | Bed Number | `string` | Ward bed identifier (e.g., `Bed 14B`) |
| `department` | Department | `choice` | `Cardiology`, `ICU`, `Surgical`, `Recovery`, `Orthopaedics`, `Emergency`, `Paediatrics`, `Radiology`, `Pharmacy` |
| `bed_status` | Bed Status | `choice` | `Occupied`, `Cleaning`, `Available`, `Reserved` |
| `patient` | Patient | `reference` | Currently assigned `x_snc_caresync_1_patient` |
| `prediction_available` | Prediction Available | `boolean` | True when all open tasks are cleared for discharge sign-off |
| `prediction_available_time` | Prediction Available Time | `glide_date_time` | Dynamically computed ETA |
| `prediction_confidence` | Prediction Confidence | `integer` | Dynamic score (`60`–`95`%) |
| `prediction_source` | Prediction Source | `string` | e.g., `CareSync Rules Engine` |
| `bottleneck_flag` | Bottleneck Flag | `boolean` | Indicates active departmental delay |
| `bottleneck_department` | Bottleneck Department | `string` | Pending departments blocking bed release |

---

### 5. Medication Administration Record (`x_snc_caresync_1_medication_administration_record`)
Tamper-evident audit log linking scheduled doses, nurse identity, and bedside barcode scan verification.

| Column Name | Label | Type | Notes / Choices |
| :--- | :--- | :--- | :--- |
| `patient` | Patient | `reference` | References `x_snc_caresync_1_patient` |
| `clinical_task` | Clinical Task | `reference` | References `x_snc_caresync_1_clinical_task` |
| `medication_name` | Medication Name | `string` | Prescribed medication |
| `dosage` | Dosage | `string` | Prescribed dose |
| `dose_status` | Dose Status | `choice` | `Scheduled`, `Upcoming`, `Administered`, `Missed`, `Mismatched` |
| `scheduled_time` | Scheduled Time | `glide_date_time` | Target dose time |
| `reminder_sent_time` | Reminder sent time | `glide_date_time` | Pre-dose alert timestamp |
| `administered_time` | Administered Time | `glide_date_time` | Verified administration timestamp |
| `administering_nurse` | Administering Nurse | `reference` | References `sys_user` |
| `barcode_verified` | Barcode Verified | `boolean` | Result of wristband + medication scan |
| `mismatch_reason` | Mismatch Reason | `string` | Details recorded if scan fails validation |

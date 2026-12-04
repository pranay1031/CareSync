# ServiceNow Deployment Guide

This guide walks through importing and configuring **CareSync-1 (`x_snc_caresync_1`)** on a ServiceNow Personal Developer Instance (PDI) or sub-production environment.

---

## Prerequisites

- **ServiceNow Instance**: Washington DC / Xanadu / Yokohama (App Engine Studio & Service Portal enabled)
- **Privileges**: `admin` role on the target instance to import and commit Remote Update Sets
- **Optional Plugins** (for full AI & Virtual Agent capabilities):
  - Virtual Agent (`com.glide.cs.chatbot`)
  - Now Assist / Generative AI Controller (`sn_generative_ai` / `sn_nowassist`)
  - AI Agent Studio (`sn_aia`)
- **API Key**: A Google Gemini API key (if testing live LLM parsing / CareSyncGemini responses)

---

## Step 1: Import & Commit the Remote Update Set

1. Log in to your ServiceNow instance as `admin`.
2. Navigate to **System Update Sets > Retrieved Update Sets**.
3. Click **Import Update Set from XML** at the bottom of the list.
4. Select `update-set/sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml` from this repository and click **Upload**.
5. Open the uploaded **CareSync-1** Retrieved Update Set record (`state = Loaded`).
6. Click **Preview Update Set** and resolve any preview notices/collisions if prompted.
7. Click **Commit Update Set** to install all tables, scripts, Service Portal pages/widgets, flows, roles, and ACLs.

---

## Step 2: Configure Credentials (Sanitized in Repo)

Because API keys are sanitized before version control, configure your Gemini API key post-commit:

1. **System Property (`sys_properties`)**:
   - Navigate to `sys_properties.list`.
   - Update `x_snc_caresync_1.caresync.gemini.api_key` with your Gemini API key.
   - *(Note: `GeminiClinicalTaskParser` calls `gs.getProperty('caresync.gemini.api_key')`. If your instance resolves scoped properties strictly with the scope prefix, also verify or create `caresync.gemini.api_key` or update line 35 of `GeminiClinicalTaskParser` to include the `x_snc_caresync_1.` prefix.)*
2. **Outbound REST Message (`sys_rest_message`)**:
   - Navigate to **System Web Services > Outbound > REST Message** and open **`chatbot api`**.
   - Under HTTP Methods (`Generate Content` / `Default GET`), update the `x-goog-api-key` HTTP header from `YOUR_GEMINI_API_KEY_HERE` to your active Gemini API key.

---

## Step 3: Post-Commit Verification Checklist

1. **Verify SLA Definition Target Table**:
   - Navigate to **Service Level Management > SLA > SLA Definitions** and open **`CareSync Bedside Handoff`**.
   - Confirm the **Table** field points to `x_snc_caresync_1_clinical_task` (`Clinical Task`).
2. **Assign Scoped Roles (`sys_user_role`)**:
   - Assign `x_snc_caresync_1.doctor`, `x_snc_caresync_1.nurse`, `x_snc_caresync_1.family`, or `x_snc_caresync_1.admin` to your test users.
3. **Verify Flow Designer Flow**:
   - Open **Workflow Studio / Flow Designer** and confirm **`CareSync - Bedside Handoff Processing`** is active and connected to your active GenAI/MID configuration if required.
4. **Launch the Service Portal**:
   - Open `https://<your-instance>.service-now.com/caresync1`
   - Available pages:
     - `?id=welcome` — Doctor Clinical Command Center
     - `?id=patients` — Live Patient Directory
     - `?id=patient_details&sys_id=<patient_sys_id>` — Patient Clinical Profile
     - `?id=caresync_bed` — Predictive Bed Board
     - `?id=barcode` — Webcam Barcode / QR Scanner
     - `?id=voice_agent_test` — Voice Agent Speech-to-Text / TTS Test Harness

---

## Step 4: Quick Functional Smoke Test

1. **Create a Patient & Bed**: Create a `x_snc_caresync_1_bed_management` record (e.g., `Bed 14B`) and a `x_snc_caresync_1_patient` record linked to it.
2. **Submit a Bedside Handoff**: Open the **Bedside Handoff Quick Entry** Record Producer, dictate or type `"Urgent post-op Paracetamol 500mg IV and start physiotherapy"`, and submit.
3. **Verify Automated Parsing & Bed Intelligence**:
   - Confirm the created `x_snc_caresync_1_clinical_task` auto-populates `assigned_dept`, `task_type`, `priority = 1 - Critical`, and `barcode_scan_id`.
   - Open the linked `x_snc_caresync_1_bed_management` record and confirm `bottleneck_flag = true`, `bottleneck_department`, `prediction_available_time`, and `prediction_confidence` updated automatically.
4. **Test Barcode Scanning**: Navigate to `/caresync1?id=barcode` (Chrome/Edge with webcam permission) and scan a QR/barcode containing the Patient Number (e.g., `PAT0000001`).

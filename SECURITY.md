# Security, Credential Management & DPDP Act (2023) Compliance

## 1. Credential Sanitization & Secret Hygiene

The ServiceNow Remote Update Set in `update-set/sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml` has been **sanitized prior to version control**:

- `sys_properties`: `x_snc_caresync_1.caresync.gemini.api_key` is set to `YOUR_GEMINI_API_KEY_HERE`.
- `sys_rest_message_fn_headers`: `x-goog-api-key` header on the `chatbot api` REST Message is set to `YOUR_GEMINI_API_KEY_HERE`.
- **Header-Only API Key Transport**: [`GeminiClinicalTaskParser.js`](src/script-includes/GeminiClinicalTaskParser.js) transmits the Gemini key via the `x-goog-api-key` HTTP header rather than URL query parameters (`?key=...`), preventing credential exposure in outbound HTTP or proxy logs, and exits safely when no live key is configured.

**Never commit live API keys, OAuth tokens, or ServiceNow instance passwords to Git.** After importing the Update Set into a ServiceNow instance, configure credentials directly inside ServiceNow System Properties (`sys_properties`) or Connection & Credential Aliases (`sys_alias`).

---

## 2. ServiceNow Application Security Hardening

All artifacts in `src/` and `update-set/` have been audited against ServiceNow secure coding standards:

1. **ACL-Enforced Data Access (`GlideRecordSecure`)**:
   - All 6 data-reading Service Portal widget server scripts (`caresync-analytics-dashboard`, `caresync-doctor-welcome`, `caresync-live-patients`, `caresync-patient-details`, `caresynnc-bed-board`, `webcam-barcode-scanner`) use `GlideRecordSecure` instead of `GlideRecord` so ServiceNow table and field ACLs (`sys_security_acl`) are strictly enforced for the authenticated session user.
2. **Authenticated Portal Posture (`public = false`)**:
   - All 6 Service Portal pages and all 9 custom Service Portal widgets (`sp_widget`) have `public = false`, ensuring no unauthenticated anonymous access to clinical dashboards, patient records, or bedside tools.
3. **XSS & DOM Injection Prevention**:
   - All Service Portal templates use AngularJS interpolation (`{{...}}`) rather than unescaped `ng-bind-html`.
   - [`voice_input_mic_macro.xml`](src/ui-macros/voice_input_mic_macro.xml) uses `textContent` instead of `innerHTML` for button state updates.
4. **Scoped Role-Based Access Control (RBAC)**:
   - 10 scoped roles (`x_snc_caresync_1.admin`, `doctor`, `nurse`, `patient`, `family`, `user`, plus table-level user roles) and 24 `sys_security_acl` records govern `create`, `read`, `write`, `delete`, and AI execution permissions.

---

## 3. Patient Privacy & DPDP Act (2023) Guardrails

CareSync implements privacy-by-design aligned with India's **Digital Personal Data Protection (DPDP) Act, 2023**:

1. **Explicit Consent Tracking**:
   - `x_snc_caresync_1_patient` includes `consent_dpdp` (`DPDP Consent`) to track patient/guardian consent before enabling family-facing updates.
2. **Family Voice AI Guardrails (`CareSync Family Voice Agent`)**:
   - Inspects incoming family queries for restricted clinical keywords (`diagnosis`, `vitals`, `lab results`, `blood pressure`, `medication details`, `doctor notes`).
   - Any clinical query triggers a DPDP privacy guardrail response and redirects to hospital duty staff.
   - Non-clinical status queries are scoped strictly to doctor-approved fields (`is_doctor_approved`, `family_status_update`, `next_update_time`) on `x_snc_caresync_1_care_plan`.
3. **Role-Aware Assistant Safety Rules (`CareSyncGemini`)**:
   - Injects the caller's ServiceNow role and enforces 10 safety rules preventing diagnosis, prescription changes, or cross-patient disclosure.
4. **Tamper-Evident Medication Audit Trail**:
   - `x_snc_caresync_1_medication_administration_record` logs `administering_nurse`, `administered_time`, `barcode_verified`, `scheduled_time`, and `mismatch_reason` for every medication event.

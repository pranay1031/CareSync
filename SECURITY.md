# Security, Credential Management & DPDP Act (2023) Compliance

## 1. Credential Sanitization Notice

The ServiceNow Remote Update Set in `update-set/sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml` has been **sanitized prior to version control**:

- `sys_properties`: `x_snc_caresync_1.caresync.gemini.api_key` is set to `YOUR_GEMINI_API_KEY_HERE`.
- `sys_rest_message_fn_headers`: `x-goog-api-key` header on the `chatbot api` REST Message is set to `YOUR_GEMINI_API_KEY_HERE`.

**Never commit live API keys, OAuth tokens, or ServiceNow instance passwords to Git.** After importing the Update Set into a ServiceNow Personal Developer Instance (PDI) or enterprise sub-prod environment, configure credentials directly inside ServiceNow System Properties (`sys_properties`) or Connection & Credential Aliases (`sys_alias`).

---

## 2. Patient Privacy & DPDP Act (2023) Guardrails

CareSync handles sensitive clinical and patient status data and implements privacy-by-design aligned with India's **Digital Personal Data Protection (DPDP) Act, 2023**:

1. **Explicit Consent Tracking**:
   - The `x_snc_caresync_1_patient` table includes a `consent_dpdp` (`DPDP Consent`) boolean field to track patient/guardian consent before enabling family-facing updates.
2. **Data-Layer Isolation & Role-Based Access Control (RBAC)**:
   - Dedicated scoped roles (`x_snc_caresync_1.doctor`, `x_snc_caresync_1.nurse`, `x_snc_caresync_1.patient`, `x_snc_caresync_1.family`, plus table-level user roles and `x_snc_caresync_1.admin`) govern record access via 24 scoped `sys_security_acl` rules.
3. **Family Voice AI Guardrails (`CareSync Family Voice Agent`)**:
   - Enforces keyword and intent inspection for restricted clinical terms (`diagnosis`, `vitals`, `lab results`, `blood pressure`, `medication details`, `doctor notes`).
   - Any clinical query immediately triggers a privacy guardrail response and redirects to hospital duty staff.
   - Non-clinical status queries are scoped exclusively to doctor-approved fields (`family_status_update`, `next_update_time`, `is_doctor_approved`) on `x_snc_caresync_1_care_plan`.
4. **Tamper-Evident Medication Audit Trail**:
   - `x_snc_caresync_1_medication_administration_record` logs `administering_nurse`, `administered_time`, `barcode_verified`, `scheduled_time`, and `mismatch_reason` for every medication event.

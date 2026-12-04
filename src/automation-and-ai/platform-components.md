# ServiceNow Platform Automation, AI & Governance Components

All components below are packaged inside `update-set/sys_remote_update_set_c75fc211fdfa43107f44e3e31b6e7e6f.xml` under application scope **`x_snc_caresync_1`** (`CareSync-1` v1.0.0).

---

## 1. Flow Designer (`sys_hub_flow` & `sys_hub_action_type_definition`)

| Artifact | Type | State | Purpose |
| :--- | :--- | :--- | :--- |
| `CareSync - Bedside Handoff Processing` | Flow (`sys_hub_flow_ae4c2182acaa03107f44caf6b70971b1`) | Active (`true`) | Automates bedside handoff processing and GenAI completion (`Amazon Bedrock Chat Completion Message Creator` action step) |
| `Parse Bedside Handoff (Gemini)` | Custom Action (`sys_hub_action_type_definition_360f024eacee03107f44caf6b7097128`) | Draft (`true`) | Custom Flow Action accepting `urgency_reason` input for Gemini-backed parsing |

---

## 2. ServiceNow AI Agent & Now Assist (`sn_aia_agent`, `sn_nowassist_skill_config`)

### AI Agent: `CareSync Family Voice Agent`
- **Record**: `sn_aia_agent_654e082645a643107f449be650fa457d`
- **Description**: Provides non-sensitive, doctor-approved patient status updates to family members while strictly enforcing DPDP Act (2023) privacy guardrails by redirecting clinical inquiries to hospital staff.
- **Configured Agent Instructions**:
  1. Parse the incoming user inquiry for any restricted clinical keywords (e.g., `diagnosis`, `vitals`, `lab results`, `blood pressure`, `medication details`, `doctor notes`).
  2. If any restricted clinical keyword is detected, immediately trigger the DPDP privacy guardrail message and redirect the query to hospital duty staff.
  3. If no restricted keywords are detected, execute the `CareSyncFamilyVoice` tool to fetch only doctor-approved status updates from the patient's Care Plan.
  4. Format the final response using the retrieved doctor-approved status update and next scheduled update time, then deliver it to the user.

### Now Assist Skill Configs (`sn_nowassist_skill_config`)
- `clinical task` (`sn_nowassist_skill_config_1bdd4c0b09a203107f44769b15f0b574`)
- `Clinical Reason` (`sn_nowassist_skill_config_8d815587092e03107f44769b15f0b51e`)
- `Clinical Task Summarization 1` (`sn_nowassist_skill_config_d558c98f09aa03107f44769b15f0b5bf`)

> **Note**: These Now Assist skill configurations are captured as inactive (`active: false`) in the update set so administrators can bind them to an active Now Assist / OneExtend provider on the target instance.

---

## 3. Virtual Agent Topics (`sys_cs_topic`)

| Topic Name | Title | Active | Purpose |
| :--- | :--- | :--- | :--- |
| `patient_hospital_support` | Patient Hospital Support | `true` | Family & patient conversational support flow |
| `bedsidehandoff` | bedsidehandoff | `true` | Conversational bedside handoff capture |

---

## 4. SLA Definitions (`contract_sla`)

| SLA Name | Target Table (in XML) | Duration | Start Condition | Stop Condition |
| :--- | :--- | :--- | :--- | :--- |
| `CareSync Bedside Handoff` | `x_snc_caresync_clinical_task` *(verify target table on import)* | `00:01:00` (60 seconds) | `task_type=bedside handoff^state=2` | `state=3` (Closed Complete) |

---

## 5. Outbound REST Integrations (`sys_rest_message`)

| REST Message | Function | Method | Endpoint |
| :--- | :--- | :--- | :--- |
| `chatbot api` | `Generate Content` | `POST` | `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent` |
| `chatbot api` | `Default GET` | `GET` | `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` |
| *(Dynamic via `FHIREmrClient`)* | HL7 FHIR R4 | `GET` | `https://hapi.fhir.org/baseR4` (`Observation`, `Condition`, `AllergyIntolerance`, `MedicationRequest`) |

---

## 6. Scoped Roles & ACLs (`sys_user_role`, `sys_security_acl`)

- **Clinical & Portal Roles**:
  - `x_snc_caresync_1.admin`
  - `x_snc_caresync_1.doctor`
  - `x_snc_caresync_1.nurse`
  - `x_snc_caresync_1.patient`
  - `x_snc_caresync_1.family`
  - `x_snc_caresync_1.user`
- **Table-Specific Roles**:
  - `x_snc_caresync_1.patient` / `care_plan_user` / `clinical_task_user` / `bed_management_user` / `medication_administration_record_user`
- **Access Control Lists**: 24 `sys_security_acl` records covering `create`, `read`, `write`, `delete` across all 5 custom tables plus `execute` ACLs for the AI Agent and Now Assist skills.

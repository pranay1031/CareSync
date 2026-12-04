# Record Producer: Bedside Handoff Quick Entry

- **Table**: `x_snc_caresync_1_clinical_task` (`Clinical Task`)
- **Record Type**: `sc_cat_item_producer`
- **XML Record**: `sc_cat_item_producer_ec89e10eac6a03107f44caf6b70971f8`

## Variables (`item_option_new`)

| Variable Name | Question Text | Type | Purpose |
| :--- | :--- | :--- | :--- |
| `patient` | Patient | Reference (`8`) | Target patient record (`x_snc_caresync_1_patient`) |
| `care_plan` | Care Plan | Reference (`8`) | Associated Care Plan (`x_snc_caresync_1_care_plan`) |
| `voice_input_mic_var` | Voice Input Mic Var | Macro / Widget (`14`) | Embeds Web Speech API dictation (`voice_input_mic` / `voice_input_mic_macro`) |
| `handoff_notes` | Handoff Note / Dictation | Multi-line Text (`2`) | Free-text or voice-dictated bedside instruction |

## Server-Side Producer Script

```javascript
current.capability_source = 'bedside handoff';
current.urgency_reason = producer.handoff_notes;
```

Upon submission, the `before` Business Rule [`CareSync - Bedside Handoff Parsing`](../business-rules/CareSync_Bedside_Handoff_Parsing.js) parses `current.urgency_reason`, auto-populates department routing, task type, priority, scheduled dose window, and barcode tracking ID, and invokes the Generative AI controller with deterministic rules-engine fallback.

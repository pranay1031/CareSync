# CareSync Service Portal Configuration

- **Portal Name**: `CareSync 1` (`sp_portal`)
- **URL Suffix**: `/caresync1`
- **Header / Footer**: `CareSync Main Header` (`sp_header_footer_c9dd2eab842e03107f445344afedf2ef`)
- **External Dependencies**: `html5-qrcode` (`https://unpkg.com/html5-qrcode`) for client-side webcam barcode/QR scanning

## Portal Pages (`sp_page`)

| Page ID | Title | Primary Purpose |
| :--- | :--- | :--- |
| `welcome` | Welcome | Doctor Command Center landing page (KPIs, live clock, recent clinical activity) |
| `patients` | Patients | Live searchable patient directory with FHIR ID, room, bed, and status |
| `patient_details` | Patient Details | Detailed single-patient clinical, demographic, allergy, and bed view (`?id=patient_details&sys_id=...`) |
| `caresync_bed` | CareSync Bed | Real-time Cardiac ICU Predictive Bed Board with ETA and bottleneck indicators |
| `barcode` | Barcode | Universal webcam barcode/QR scanner for Patient Wristbands (`PAT...`) and Task IDs |
| `voice_agent_test` | Voice Agent Test | Browser Web Speech API + SpeechSynthesis test harness for Family/Staff voice agent |

## Widgets Inventory (`sp_widget`)

| Widget Name | Widget ID | Source Folder | Key Technologies |
| :--- | :--- | :--- | :--- |
| **CareSync Header** | `caresync_header` | [`caresync-header/`](widgets/caresync-header/) | Custom sticky clinical navbar, live indicator, user initials |
| **CareSync Doctor Welcome** | `caresync_doctor_welcome` | [`caresync-doctor-welcome/`](widgets/caresync-doctor-welcome/) | Live KPI queries (`patient`, `clinical_task`, `bed_management`, `MAR`), `$interval` clock |
| **CareSync Live Patients** | — | [`caresync-live-patients/`](widgets/caresync-live-patients/) | AngularJS filter search, FHIR ID display, `$location.search` drill-down |
| **CareSync Patient Details** | — | [`caresync-patient-details/`](widgets/caresync-patient-details/) | URL parameter lookup (`$sp.getParameter('sys_id')`), safe `getDisplayValue()` rendering |
| **CareSync Bed Board** | `caresynnc-bed-board` | [`caresynnc-bed-board/`](widgets/caresynnc-bed-board/) | Color-coded CSS Grid bed status (`Available`, `Bottleneck`, `Occupied`) |
| **CareSync Analytics Dashboard** | `caresync_analytics_dashboard` | [`caresync-analytics-dashboard/`](widgets/caresync-analytics-dashboard/) | Aggregated operational stats across Patients, Care Plans, Tasks, SLA Breaches, Beds |
| **Voice Input Mic** | `voice_input_mic` | [`voice-input-mic/`](widgets/voice-input-mic/) | Web Speech API (`SpeechRecognition`) dictation injected into `handoff_notes` |
| **Webcam Barcode Scanner** | `webcam-barcode-scanner` | [`webcam-barcode-scanner/`](widgets/webcam-barcode-scanner/) | `Html5QrcodeScanner`, Web Audio API confirmation beep, Patient/Task lookup |
| **voice_agent_poc** | `voice_agent_poc` | [`voice-agent-poc/`](widgets/voice-agent-poc/) | Bidirectional Speech-to-Text + `speechSynthesis` TTS proof of concept |

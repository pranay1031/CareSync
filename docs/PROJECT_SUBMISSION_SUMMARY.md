# SNU HackNow India 2026 — Project Idea Submission Summary

- **Project**: CareSync — An SLA-Driven Clinical Care Orchestration Platform
- **Track / Sector**: App Engine Studio · Healthcare
- **Problem Statement**: Patient Care Coordination & Clinical Workflow Automation
- **Team**: Team Abhimanyu (Aditya University, Andhra Pradesh, India)
- **Build Window**: 30 Days · 5 Phases

---

## Problem & Hospital-Economics Context

Multi-specialty hospitals rely heavily on phone calls, paper sticky notes, and disconnected clinical messages to coordinate care transitions across surgery, ICU nursing, pharmacy, physiotherapy, and dietetics.

| Metric | Healthcare Context |
| :--- | :--- |
| **2.5–5M / year** | Preventable deaths globally linked to poor care quality and coordination failures (WHO / WEF) |
| **80%** | Serious medical errors occurring during patient handoffs across departments or shifts (The Joint Commission) |
| **35% of shift** | Nursing time spent on manual coordination rather than direct patient care (~3 hours of an 8-hour shift) |
| **INR 15,000–25,000** | Average hospital bed-day value lost per delayed bed turnover |

---

## Six Signature Capabilities + Feature Goals

| # | Capability | Core Mechanism | Differentiator |
| :--- | :--- | :--- | :--- |
| **01** | **Bedside Handoff in 60s** | Quick-entry Record Producer + Web Speech dictation + AI/Rules parsing into department tasks | AI Confidence + Human Override + Explainability Trail |
| **02** | **Predictive Bed Intelligence** | Dynamic bed availability ETA computed from open Care Plan / Clinical Task milestones | Cross-Department Bottleneck Attribution |
| **03** | **Family Voice Agent** | AI Agent / Virtual Agent scoped strictly to doctor-approved Care Plan status fields | DPDP Act (2023) Privacy Guardrails & ACL Isolation |
| **04** | **Medication Safety Loop** | Bedside barcode/QR validation (`Html5QrcodeScanner`) against patient & task/MAR records | Reuses the same core Clinical Task & escalation backbone |
| **05** | **Medication Time-to-Time Tracking** | End-to-end dose lifecycle (`Scheduled` → `Upcoming` → `Administered` / `Missed` / `Mismatched`) | Tamper-evident MAR audit trail |
| **06** | **Voice Calling Agent & Multi-Channel Alerts** *(Feature Goal)* | Automated outbound telephony/IVR voice calls (Twilio / Hospital PBX) with DTMF acknowledgement & smart re-escalation, plus multilingual (Telugu & English) patient appointment/medication/symptom calls with transcript logging | Alerts that cannot be missed on busy wards + automated patient outreach |
| **07** | **Live SLA Breach Ticker** *(Demo Highlight)* | Real-time ticking counter (`₹ X lost · Y min Z sec over SLA`) tied to bed-day economics | Makes operational delay cost immediately visible |

---

## 30-Day, 5-Phase Implementation Plan

1. **Phase 1**: Core tables (`Patient`, `Care Plan`, `Clinical Task`, `Bed Management`) + Role model
2. **Phase 2**: Flow Designer workflows, Now Assist / GenAI integration, Bedside Handoff MVP
3. **Phase 3**: SLA policies, Business Rules, Medication Safety Loop
4. **Phase 4**: Service Portal dashboards, Virtual Agent (`Family Voice`), Predictive Bed Forecasting
5. **Phase 5**: End-to-end testing (ATF), bug fixes, SLA breach ticker & 90-second live demo rehearsal

---

## Target Operational Impact (Illustrative 200-Bed Hospital Model)

- **35%** nursing coordination burden targeted for reclamation (~210 nurse-hours/day across 150 nurses reclaiming half of coordination overhead)
- **INR 15,000–25,000** bed-day value protected per saved turnover day (~INR 12 lakh/month at 2 turnovers/day recovered)
- **-60%** avoidable routine status interruptions to nursing staff via Family Voice
- **100%** closed-loop medication verification & time-stamped MAR tracking

---

## Team Abhimanyu — Ownership Matrix

| Team Member | Primary Role | Core Ownership |
| :--- | :--- | :--- |
| **Devadula Rohit** | Team Lead & Solution Architect | Architecture design, project coordination, documentation, Live SLA Breach Ticker narrative |
| **Meesala Vamsi** | ServiceNow Workflow Developer | Flow Designer workflows, Business Rules, SLA policies, escalation & medication tracking |
| **Avala Sai** | Integration Developer | Now Assist / GenAI integration, Virtual Agent, AI confidence loop & Voice Calling Agent roadmap |
| **Chittemreddy Pranay** | UI/UX & Service Portal Developer | Service Portal (`caresync1`), Clinical Dashboards, Analytics, Patient Views, Barcode/Voice UI |

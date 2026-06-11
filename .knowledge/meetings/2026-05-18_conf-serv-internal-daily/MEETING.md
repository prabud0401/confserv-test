# Conf Serv — internal daily (2026-05-18)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-18 (Monday) |
| **Original filename** | `Con Serv - Internal - daily (2).vtt` |
| **Stored transcript** | `conf-serv-internal-daily.vtt` |
| **Approx. duration** | ~46 minutes |
| **Format** | WebVTT (Teams-style cues with speaker tags) |
| **Related** | Client call same day: [`../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md`](../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md) |

## Participants (from transcript)

- Barath R. Bangalore  
- Prabudeva Udayasooriyan  
- Kasun Wimaladarma  
- Sasindu Sandakalum  
- Hassan Muhammad *(voice / demo segments)*

## Summary

**Pre–client-call working session** for the **Hotel Bardo** walkthrough. Team aligned on **what to show live** (tab-through screens, avoid slow local extraction), **demo data scope** (Hotel Bardo only — drop extra properties like AC Hotel San Juan), and **UX corrections** before presenting to Larissa.

### Demo / presentation prep

- Kasun: **get screens ready** — jump between tabs; **no Miro** unless needed (client may not follow architecture diagrams).  
- Barath: for client + admin, show **source document first** (email attachment / uploaded PDF), **structured fields on the left** — BEO preview is the **output**, not the first thing users see.  
- Validate **8 sample files** extraction path; show **what was extracted** vs the attachment.  
- Prabudeva: walk **Delphi → portal link email → client portal** flow; Delphi field analysis and mapping in progress.  
- For live demo: **pre-open browser tabs** — do not wait on local AI extraction during the call (Sasindu).

### Product / UX decisions

- **Single pilot property in UI:** Hotel Bardo only for now (Barath).  
- **Client can edit** on client portal where appropriate (Barath) — align admin vs client visibility.  
- **Per-event upload** in multi-event programs — upload scoped to a specific event time slot; initial upload may cover full program.  
- **Version / audit UI:** keep detailed changelog on **admin**; client portal audit can be lighter / separate (Sasindu + Barath).  
- **Summary upload** step — Barath asked where the “summary upload” first page fits in the flow (follow through in design).

### Engineering / staffing

- Prabudeva gave **console portal access** to Sasindu; shared URL pending.  
- Kasun: **Sales production** handoff to Dana this week (Sasindu on L2 frontend / dev backend).  
- **ConfServ staffing:** cannot depend only on Hassan; **hire one–two** more (Kasun) — Rohan/Umair onboarding discussed.  
- Prabudeva: needs time to **clean duplicates** in knowledge/repos before next feature push; repo cleanup sessions logged **2026-05-19**.

### Follow-ups (extracted)

- [ ] **Barath / delivery:** portal link + Delphi field export + workflow questions to Larissa (see client `MEETING.md`).  
- [ ] **Prabudeva:** source-doc-first layout on client + admin; Hotel Bardo–only data in demo.  
- [ ] **Sasindu:** tabbed demo path; attachment preview as default tab.  
- [ ] **Hassan:** section-by-section extraction alignment with backend endpoints.  
- [ ] **Kasun:** production deploy / auth when schema ready.

---

*Indexed in hub `README.md` meetings section, 2026-05-19.*

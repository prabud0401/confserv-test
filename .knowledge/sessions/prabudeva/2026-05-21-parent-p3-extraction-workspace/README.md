# P3 — Extraction & event workspace

| Field | Value |
|-------|-------|
| **Parent ID** | **P3** |
| **Priority** | P1 (after P1 initiation shipped) |
| **Owner** | Prabudeva / Sasindu |
| **Status** | In progress (T5 Phase 2 + source DnD shipped **main** 2026-05-25) |
| **Goal** | **Event-first** workspace: customer **agenda PDF ↔ Delphi events**, show **gaps**, clean **catalog labels**, hotel rules for **multi-event BEO** — AP-style side-by-side (not setup-catalog-first). |

**Index:** [`../2026-05-19-internal-daily-tasks/README.md`](../2026-05-19-internal-daily-tasks/README.md)  
**Wed 2026-05-20:** Barath — baby steps after initiation; DB design review with Kasun before full UI.  
**Thu 2026-05-21:** Barath — **step-by-step:** (1) list filters + initiate email, (2) customer token upload, (3) **three panels** after upload; defer **T6** / revisions; **client auth** → Hassan (Kasun).  
**Fri 2026-05-22:** Initiate path demo’d; three panels deferred to Phase 3.  
**2026-05-25:** **Phase 1** — event workspace shipped ([`SESSION`](../2026-05-25-t5-event-workspace-shipped/SESSION.md)). **Phase 2** — extraction three-panel, source DnD, History Source tab → **main** PRs **5486/5487** ([`SESSION`](../2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md)).  
**Mon 2026-05-25 call:** Barath — **cleanup first** (PDF preview, simplify source panel); **Larissa Tuesday**; **no scope creep**. Hotel Bardo-only demos already in use. [`MEETING.md`](../../meetings/2026-05-25_conf-serv-internal-daily/MEETING.md).

---

## Extraction phases (updated from Mon call)

| Phase | What | Status |
|-------|------|--------|
| **1** | Admin workspace — events, line items, history, compose email | ✅ Shipped (PRs 5467–5470) |
| **2** | AI extraction — three-panel review, approve/reject, source DnD, History Source tab | ✅ Shipped (PRs 5486/5487) |
| **3** | **Cleanup** — exact PDF preview, simplify source panel, English-only | **Current** |
| **4** | Client portal — adjust from Larissa session (upload/revision flow); FT-9/10/11 | After Larissa |
| **5** | Event mapper/gaps — K8 bridge, `source_document_text` on prod, gap detection UI | Later |

---

## Subtasks

| Order | ID | Subtask | Owner | Session |
|-------|-----|---------|-------|---------|
| 1 | **T5** | Event workspace + extraction + source DnD (**Phase 1+2 shipped; Phase 3 cleanup**) | Prabudeva / Sasindu | [`../2026-05-19-task-05-side-by-side-preview`](../2026-05-19-task-05-side-by-side-preview/README.md) |
| 2 | **T6** | Delphi catalog label cleanup — **deferred** (now unblocked, Barath says later) | Prabudeva / Sasindu | [`../2026-05-19-task-06-delphi-label-cleanup`](../2026-05-19-task-06-delphi-label-cleanup/README.md) |
| 3 | **T8** | Multi-event → one BEO grouping rules (hotel answers) | Prabudeva | [`../2026-05-19-task-09-multi-event-beo`](../2026-05-19-task-09-multi-event-beo/README.md) |
| — | **Auth** | Client **token/OTP** (initiate link) | Hassan | [**P4 EM-6**](../2026-05-22-task-em6-client-otp-auth/README.md) |

---

## Order of work (Barath Mon call)

```
Phase 3 cleanup ──► Larissa validation (Tue) ──► client portal (Phase 4)
                                              └──► prod deploy + smoke
K8 bridge ──► source_document_text on prod ──► event mapper/gaps (Phase 5)
T6 / T8 ──► deferred until cleanup + Larissa done
```

---

## Done when

- [x] Three-panel extraction review + per-item approve before apply (2026-05-25, main)
- [x] Source line drag to section; History Source tab on applied items (2026-05-25, main)
- [ ] **Phase 3 cleanup:** PDF preview, source panel simplify, English-only
- [ ] **Client portal** validated with Larissa, customer flow working end-to-end
- [ ] Agenda PDF maps to Delphi events; gaps visible in production K8 path ([T5](../2026-05-19-task-05-side-by-side-preview/README.md))
- [ ] Catalog labels clean in extraction UI ([T6](../2026-05-19-task-06-delphi-label-cleanup/README.md))
- [ ] BEO grouping rules documented from hotel ([T8](../2026-05-19-task-09-multi-event-beo/README.md))

---

## Use in a new chat (whole parent)

```
ConfServ only. Parent P3 — extraction and event workspace (event-first, not setup-first).
Read: projects/.knowledge_confserv/sessions/prabudeva/2026-05-21-parent-p3-extraction-workspace/README.md
Subtasks: T5, T6, T8.
```

# ConfServ internal daily — summary, tasks, and plan

Source: Teams transcript (`conf-serv-internal-daily.vtt`, ~27 min substantive discussion ending ~30 min).

---

## 1. Executive summary

The team aligned on **how customer-provided unstructured data** (documents, spreadsheets, free text) maps into **fixed Delphi catalogs** while keeping BEO/output coherent.

- **Problem:** Customer inputs are open-ended; Delphi offers static option lists. AI must normalize into Delphi-shaped fields yet still capture leftovers.
- **Agreed overflow pattern:** Values with **no matching Delphi field** flow into Delphi’s existing **additional notes** (metadata / ancillary fields)—matching how hotels handle edge cases today. Example cited: photographer detail appearing in spreadsheet notes but not on a templated BEO line item.
- **Quality lever:** Raw attribute lists aren’t enough. The team wants a **controlled mapping artifact**: per attribute, mark **whether it should be populated from customer documents**, add a **one-line semantic description**, and optionally **required/for UI gating**. That narrows prompting and avoids wrong slot-filling versus feeding the whole Delphi schema blindly to an LLM.
- **Technical direction:** Prefer **recursive / delegated agent pattern** (“RM agents”; Sasindu points to **Pandetic RM** rather than an older Recursive-Meta library) with **background workers**: UI stays responsive while agents progressively extract and fill. **Debating-agent** setups are discouraged for this large mapping task versus task-focused sub-agents using short descriptions as guidance.
- **Dependencies:** Hassan’s Delphi ↔ customer inputs ↔ BEO/output Excel (**pilot workbook filename:** **`BoomPop_BEO_Mapping_FINAL_CALL_ALIGNED.xlsx`**) feeds **extractable-vs-system** tagging; Prabudeva brings **organized lookup** keyed to real Delphi payloads and sample programs (join or reconcile Hassan’s Delphi column ↔ generated `compound_key`). **GPT / OpenAI** keys already exist in environment per call.
- **Front end:** Deferred until Kasun/designer yields a clearer prototype; **client portal surfaced first** for shared layout primitives. Hassan picks up frontend once the prototype stabilizes **in parallel with** extraction work—not after everything else.

---

## 2. Decisions / principles (explicit in call)

| # | Decision |
|---|-----------|
| D1 | Maintain a **mapping / lookup artifact** keyed to JSON parameter names—not endpoint URLs confused with payload keys (clarified during call). |
| D2 | Add **`extractable` (yes/no)** to exclude system housekeeping fields (`deleted`, `last modified`, …) from extraction scope. |
| D3 | For **extractable=yes** rows only, maintain a **concise (~1 line) human description** so agents map PDF/document snippets to correct keys reliably. |
| D4 | Use **endpoint / sheet grouping** columns (Excel tab naming, e.g. function-room bundles) so implementers partition work by API surface. |
| D5 | Optional **`required`** metadata supports portal UX (“cannot send to Delphi until filled”) via notifications—even if Delphi push semantics stay separate. |
| D6 | **Overflow / unmatched** extraction → **additional-notes-style** buckets (possibly metadata attribute per Hassan). |
| D7 | **JSON output keys must match Prabudeva’s finalized mapping keys character-for-character** for downstream Delphi sync. |

---

## 3. Tasks (tracked)

### Prabudeva Udayasooriyan — mapping artifact & Delphi alignment

| ID | Task | Notes |
|----|------|--------|
| P1 | Produce **organized lookup workbook / tab**: attribute name (JSON key), label, description (1-line for extractable only), type, endpoint group name, **`extractable` Y/N**, **`required`** if useful | Extend/refine Hassan’s existing crosswalk; reconcile with Delphi payload dumps already collected |
| P2 | Use **filled Delphi programs / Bravo hotel sample data** (~8 exemplar documents mentioned) to tighten descriptions grounded in reality | Call: refine over weekend → **Monday** delivery target |
| P3 | **Link rows** explicitly to Hassan’s latest mapping sheet so versioning stays traceable |
| P4 | Support **multi-property rollout** — pilot property workbook (“Boom Pop” in transcript) as template for **other listeners / properties** (exact count paraphrased on call) once validated | Mentioned verbally |
| P5 | Keep **GPT keys** surfaced for Hassan’s sandbox endpoint (already in ENV per discussion) |

### Hassan Muhammad — RM extraction prototype

| ID | Task | Notes |
|----|------|--------|
| H1 | Stand up **minimal Python environment** implementing **Pandetic RM** (not older Recursive-Meta library) | Plug-and-play per Sasindu; validate performance on long PDF content |
| H2 | Ingest unstructured customer samples → **structured JSON**, keys **matching** Prabudeva’s mapping artifact | Overflow into agreed metadata/additional-notes fields |
| H3 | Expose **HTTP endpoint + API key** for internal sandbox testing (coordinate with Sasindu/Kasun if gateway rules apply) |
| H4 | **`BoomPop_BEO_Mapping_FINAL_CALL_ALIGNED.xlsx`** — SharePoint/source-of-truth per team; store local copy under `/.knowledge/reference/beo-mapping/` when needed for merges | Pilot property workbook |
| H5 | **Coordinate with Sasindu** for integration questions; align before merging solution into backend monolith |
| H6 | **Frontend follow-on** owned by Hassan once Kasun + designer circulate updated prototype—not blocked on extraction completion |

### Kasun Wimaladarma — oversight & design sequencing

| ID | Task | Notes |
|----|------|--------|
| K1 | **Review Hassan workbook** once SharePoint artifact lands | Busy day on call — follow-up asynchronously |
| K2 | **Designer session** coordinated (mentions availability after ~11:30 same day—confirm calendar separately) |
| K3 | **Prototype gate for FE** ensures Hassan implements against stable comps rather than drifting CSS |

### Sasindu Sandakalum — architecture guardrails

| ID | Task | Notes |
|----|------|--------|
| S1 | Advise Hassan on RM agent scaffolding + API strategy | Mentioned provisioning API key pathway |
| S2 | Enforce differentiation between **delegated RM extraction** versus **debate-style multi-agent loops** |

---

## 4. Dependency graph (high level)

```mermaid
flowchart LR
  subgraph Blockers_removed
    P1[P1 Lookup sheet v1 - Prabudeva]
    H1[H1 RM POC]
  end
  P1 --> H2[H2 JSON match keys]
  H1 --> H2
  H2 --> INT[Integration to ConfServ extraction API]
  P1 --> FE[Portal forms + validations]
```

---

## 5. Suggested sequencing (two-week runway)

| When | Milestone |
|------|-----------|
| **Days 1–3** | Prabudeva ships **v1 mapping tab** (`extractable`, descriptions, grouping, optional `required`); Hassan pushes **SharePoint** artifact + stubs RM repo |
| **Parallel** | Hassan runs **RM experiments** vs Prabudeva’s keys on sample uploads; iterate JSON schema mismatches daily |
| **End week 1** | Working **sandbox endpoint** emitting valid JSON skeleton for one hotel module (e.g. function room sheet) |
| **Week 2** | Tie endpoint into Django extraction job behind feature flag; Kasun-reviewed descriptions; Hassan begins **portal wiring** once Figma/stable prototype arrives |

---

## 6. Risks / follow-ups

| Risk | Mitigation |
|------|------------|
| Weak one-line descriptions → wrong slot assignment | Kasun escalation path to validate ambiguous labels with pilot property SMEs |
| Property drift (7+ estates) duplicates effort | Freeze **gold template workbook**—diff per brand only columns + allowed enumerations |
| RM token/time cost spikes | Fallback strategies mentioned (alternate ML/heuristics)—document baseline token budget after POC |

---

## 7. Verification checklist (Definition of Done for this milestone)

- [ ] Mapping workbook contains **`extractable` + scoped descriptions** aligned to JSON payload keys  
- [ ] RM POC JSON validates against keys without manual remap layer  
- [ ] Sandbox endpoint reproducible locally + documented `.env` needs  
- [ ] Overflow path proven on at least **one unmatched customer note** routed to Delphi additional-notes/metadata  
- [ ] Pilot workbook published to **SharePoint** with version note  

---

_Last distilled from verbatim transcript headings and speaker attribution; adjust dates if recordings map to exact calendar._

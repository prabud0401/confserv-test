# Prompt — recreate ConfServ workflow diagram with questions

Copy everything inside the fenced block into **Cursor**, **ChatGPT**, **Claude**, **Miro AI**, **Lucidchart**, or **draw.io** (Diagram → Insert → Advanced → Mermaid).

---

## Master prompt

```
Create a professional system flow diagram for Highgate Conference Services (ConfServ) — Hotel Bardo pilot.

Audience: Larissa (hotel CS) and engineering. Show WHO acts at each step and which onboarding question IDs apply.

## Systems / actors (swimlanes or color groups)
1. Sales
2. Delphi (PMS / BEO system of record)
3. ConfServ CS admin portal (booking list by hotel, inbox buckets)
4. Customer portal (https://highgate-conference-services.blueoceansp.dev/)
5. Blue Ocean automation (AI extraction, push back to Delphi)

## Happy-path flow (left to right or top to bottom)
1. [Prerequisite] Delphi setup catalog exported to Excel — hotel marks keep/merge/inactivate (questions F1–F4). Parallel track feeds extraction dropdowns (F2, F3).
2. Contract signed; booking exists in Delphi — may need manual event creation (B1). Sales hands off to conference services (B4).
3. Booking moves through Delphi stages: tentative → prospect → definite → confirmed. Which stages appear in ConfServ inbox? (B2). CS work queues: (1) Signed/pending initiation, (2) Initiated, (3) Customer engaged (G1, G2).
4. Hotel defines agenda vs BEO rules: which slots need a BEO, one-to-one vs many-to-one grouping (D1–D4). Terminology: booking vs event vs BEO; real event names (D5).
5. CS decides when to send customer portal link — manual vs automatic email (B3, B5). CS kickoff email wording (C1).
6. Customer opens portal: upload PDF/invite OR manual entry (C2); what email steps portal replaces (C3); edit after submit? (C4).
7. AI extraction maps customer content into Delphi BEO sections (setup, F&B, AV, etc.) using cleaned catalog.
8. CS/hotel review: special requests accept/reject/negotiate with message history (E1); auto-accept vs always review (E2); rationale on substitutions (E3).
9. Sign-off and optional e-sign in portal before push to Delphi (E4, E5). Push approved BEO to Delphi.
10. Ongoing: flag when Delphi changes after portal sign-off (G3). Optional: draft BEC when priced (H1, H2). Optional live Delphi booking walkthrough (H3).

## Meta (outside main flow, dashed box)
- Weekly working sessions and hotel team split (A1, A2, A3)

## Labeling rules
- On each flow box, show step name + question IDs in bold, e.g. "CS sends portal link · B3 B5 C1".
- Use a legend table: Step | Questions | Section (A–H).
- Keep diagram readable: max 12–15 main boxes; put detail in legend.
- Output format: Mermaid flowchart TB with subgraphs per actor OR a swimlane diagram. Also provide a one-page ASCII fallback.

## Source questions (exact IDs)
A: A1 weekly cadence, A2 attendees, A3 task split
B: B1 events after contract, B2 Delphi stages in inbox, B3 when send portal link, B4 sales handoff, B5 auto vs manual email
C: C1 kickoff template, C2 upload vs manual, C3 portal replaces what, C4 customer edit after submit
D: D1 BEO vs informational slots, D2 one-to-one vs many-to-one BEO, D3 grouping in Delphi, D4 which events get BEO, D5 labels/naming
E: E1 special requests, E2 auto-accept, E3 rationale, E4 sign-off role, E5 e-sign
F: F1 spreadsheet format, F2 canonical names, F3 hidden fields, F4 approves bulk inactivate
G: G1 three inbox buckets, G2 own queue vs backup, G3 Delphi drift after sign-off
H: H1 draft BEC pilot?, H2 pricing lines, H3 live Delphi booking session

Do not invent steps not listed above. Mark open decisions with a "?" icon on the box (B2, B3, D2, etc.).
```

---

## Short prompt (quick refresh)

```
Draw ConfServ flow: Delphi booking → CS inbox (G1/G2) → CS sends portal (B3,B5,C1) → customer portal (C2-C4) → AI extract (F2,F3,H2) → hotel review (E1-E3) → sign/push Delphi (E4,E5,G3,H1). Side path: Excel catalog F1-F4. Meta: A1-A3, H3. Label every box with question IDs from A–H. Mermaid + legend table.
```

---

## Tool-specific tips

| Tool | How to use |
|------|------------|
| **Cursor / VS Code** | Open `LARISSA-WORKFLOW-DIAGRAM.md` → preview Mermaid → ask agent to edit subgraphs |
| **Mermaid Live** | Paste code block from `LARISSA-WORKFLOW-DIAGRAM.md` → Export PNG/SVG |
| **draw.io** | Arrange → Insert → Advanced → Mermaid, or rebuild swimlanes manually from prompt |
| **Miro / Lucidchart** | Paste master prompt → refine layout → link to Larissa email |
| **PowerPoint** | Export PNG from Mermaid Live → one slide per swimlane optional |

---

## Files in this session

| File | Role |
|------|------|
| `LARISSA-WORKFLOW-DIAGRAM.md` | Canonical Mermaid + ASCII + question index |
| `DIAGRAM-PROMPT.md` | This file — copy/paste prompts |
| `LARISSA-ONBOARDING-EMAIL.md` | Question wording for Larissa |

When questions change, update **both** the email MD and the diagram MD, then rerun the master prompt if you rebuild in an external tool.

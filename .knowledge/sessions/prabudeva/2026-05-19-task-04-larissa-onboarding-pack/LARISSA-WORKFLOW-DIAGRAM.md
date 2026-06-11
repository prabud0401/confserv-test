# ConfServ system flow — questions on the diagram

End-to-end flow for **Hotel Bardo** with onboarding question IDs (**A–H**) placed where each answer is needed. Source: [LARISSA-ONBOARDING-EMAIL.md](./LARISSA-ONBOARDING-EMAIL.md) · [2026-05-18 client call](../../meetings/2026-05-18_conf-serv-client-hotel-bardo/MEETING.md).

**Regenerate / edit:** use [DIAGRAM-PROMPT.md](./DIAGRAM-PROMPT.md).

---

## Main flow (Mermaid)

Paste into [Mermaid Live](https://mermaid.live), VS Code preview, or export from draw.io.

```mermaid
flowchart TB
  subgraph META["Outside daily flow — program setup"]
    A["Weekly sessions & team<br/><b>A1 A2 A3</b>"]
    H3["Optional: live Delphi booking KT<br/><b>H3</b>"]
  end

  subgraph PREREQ["Prerequisite — Delphi catalog"]
    F0["Export setup catalog Excel<br/><b>F1 F2 F3 F4</b>"]
    F1["Engineering: cleanup labels in portal<br/>uses F2 F3"]
  end

  subgraph SALES["Sales & contract"]
    S1["Contract signed / booking created in Delphi<br/><b>B1</b> events manual?"]
    S2["Sales → CS handoff<br/><b>B4</b>"]
  end

  subgraph DELPHI["Delphi — system of record"]
    D0["Booking stages: tentative → prospect → definite → confirmed<br/><b>B2</b> which appear in portal?"]
    D1["CS builds events / agenda in Delphi<br/><b>B1 D4 D5</b>"]
    D2["Agenda slots vs BEO rules<br/><b>D1 D2 D3</b>"]
  end

  subgraph CSINBOX["ConfServ — CS admin portal"]
    G0["Inbox buckets<br/><b>G1 G2</b><br/>① Signed · ② Initiated · ③ Customer engaged"]
    B3["CS decides: send customer portal link?<br/><b>B3 B5</b> auto-email or manual?"]
    C0["CS kickoff email to customer<br/><b>C1</b>"]
  end

  subgraph CUSTOMER["Customer portal"]
    P0["Portal login / link<br/>highgate-conference-services.blueoceansp.dev"]
    C2["Upload PDF-invite OR enter details<br/><b>C2 C3 C4</b>"]
    C3["Customer submits program data"]
  end

  subgraph EXTRACT["Automation"]
    X1["AI maps content → Delphi BEO sections<br/>dropdowns from catalog <b>F2 F3</b>"]
    X2["Pricing / line accuracy<br/><b>H2</b>"]
  end

  subgraph REVIEW["Hotel / CS review"]
    E0["CS reviews extraction<br/><b>E2 E3</b> auto-accept? rationale?"]
    E1["Special requests thread<br/><b>E1</b> accept · reject · negotiate"]
    E2["Sign-off before Delphi<br/><b>E4 E5</b> e-sign in portal?"]
  end

  subgraph PUSH["Finalize"]
    P1["Push approved BEO to Delphi"]
    G3["Delphi changed after portal sign-off?<br/><b>G3</b> flag not final"]
    H1["Draft BEC if priced<br/><b>H1</b> pilot or later?"]
  end

  A -.-> S1
  H3 -.-> D1
  F0 --> F1
  F1 --> X1

  S1 --> S2
  S2 --> D0
  D0 --> D1
  D1 --> D2
  D2 --> G0
  G0 --> B3
  B3 --> C0
  C0 --> P0
  P0 --> C2
  C2 --> C3
  C3 --> X1
  X1 --> X2
  X2 --> E0
  E0 --> E1
  E1 --> E2
  E2 --> P1
  P1 --> G3
  P1 --> H1
```

---

## Swimlane view (who does what)

```mermaid
flowchart LR
  subgraph Sales
    s1[B4 handoff]
  end
  subgraph Delphi
    d1[B1 B2 booking & events]
    d2[D1-D5 agenda / BEO rules]
    d3[F1-F4 catalog]
  end
  subgraph CS_Admin["CS — admin portal"]
    c1[G1 G2 queues]
    c2[B3 B5 C1 send link]
  end
  subgraph Customer
    u1[C2 C3 C4 portal input]
  end
  subgraph Engine["Blue Ocean"]
    e1[Extract · H2]
    e2[E1-E5 review UI]
  end

  s1 --> d1 --> d2 --> c1 --> c2 --> u1 --> e1 --> e2 --> d1
  d3 -.-> e1
```

---

## Question index by flow step

| Step | What happens | Questions |
|------|----------------|-----------|
| **0** | Program & team setup | **A1** A2 **A3** · **H3** (optional KT) |
| **1** | Delphi catalog export & cleanup | **F1** F2 F3 **F4** (before trustworthy dropdowns) |
| **2** | Contract / booking in Delphi | **B1** · **B4** |
| **3** | Delphi stage & inbox filter | **B2** · **G1** G2 |
| **4** | Events, agenda, BEO structure | **D1** D2 D3 **D4** **D5** |
| **5** | CS sends portal invite | **B3** **B5** · **C1** |
| **6** | Customer uses portal | **C2** C3 **C4** |
| **7** | AI extraction → BEO sections | **F2** F3 (catalog) · **H2** (pricing) |
| **8** | CS / hotel review | **E1** E2 E3 |
| **9** | Sign-off & push to Delphi | **E4** **E5** |
| **10** | After push / ongoing | **G3** · **H1** (BEC) |

---

## ASCII overview (email / print friendly)

```
[A1-A3 team]     [H3 optional Delphi KT]
       |
[F1-F4 Excel catalog cleanup] -----> (feeds extraction dropdowns)
       |
[B4 Sales handoff] -> [B1 contract/events in Delphi] -> [B2 stages in inbox]
       |
[D1-D5 agenda / event / BEO rules] -> [G1 G2 CS queues]
       |
[B3 B5 C1] CS sends portal link ----------------------+
       |                                                v
[G1 bucket ② Initiated]                    [CUSTOMER PORTAL]
       |                                    [C2 C3 C4 upload / enter]
       v                                                |
[AI extraction] <------------------------- [F2 F3 catalog labels]
       |                                    [H2 pricing lines]
       v
[E1 special requests] [E2 E3 CS review]
       |
[E4 E5 sign-off / e-sign]
       |
[Push BEO to Delphi] -> [G3 Delphi drift flag] -> [H1 draft BEC?]
```

---

## Links

| Doc | Purpose |
|-----|---------|
| [LARISSA-ONBOARDING-EMAIL.md](./LARISSA-ONBOARDING-EMAIL.md) | Questions + email body |
| [DIAGRAM-PROMPT.md](./DIAGRAM-PROMPT.md) | Prompt to recreate or extend diagram |
| [README.md](./README.md) | Task T4 |

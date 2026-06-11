# Miro board layout — DRAFT for review

**Status:** **Created in Miro** (2026-05-26 via MCP)  
**Board URL:** https://miro.com/app/board/uXjVHOd-buI=/  
**Board title:** ConfServ Customer Journey — Hotel Bardo (May 2026 pilot)  
**Frame size:** 1920 × 1080 (single screen-share frame)  
**Source:** [`agenda.md`](agenda.md) · [`MIRO-FLOW-PROMPT.md`](MIRO-FLOW-PROMPT.md)

---

## Board zones (top → bottom)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  TITLE BAR (full width)                                                      │
│  ConfServ Customer Journey — Hotel Bardo Savannah · Pilot May 2026          │
│  Badge: Hotel Bardo only · Nothing pushes to Delphi until CS approves       │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐  ┌──────────────────────────────────────────────────────────┐
│ GREEN STICKY │  │ MAIN FLOW — 4 swimlanes, left → right, steps ①–⑩       │
│ Pain today   │  │                                                          │
│              │  │  Lane 1: Delphi                                          │
│ PDF email →  │  │  Lane 2: CS staff portal                                 │
│ CS re-types  │  │  Lane 3: Customer portal                                 │
│ ping-pong    │  │  Lane 4: AI / automation                                 │
│              │  │                                                          │
│ Target:      │  │  [①]→[②]→[③]→[④]→[⑤]→[⑥]→[⑦?]→[⑧]→[⑨]→[⑩]              │
│ upload once  │  │                                                          │
│ review       │  └──────────────────────────────────────────────────────────┘
│ approve      │
└──────────────┘

┌─────────────────────────────┐  ┌──────────────────────────────────────────┐
│ YELLOW STICKY               │  │ RED STICKY — Not in this phase            │
│ Questions for Larissa       │  │ • Push to Delphi / Opera                  │
│ • Who gets the link?        │  │ • E-sign · billing                        │
│ • Revised doc: replace?     │  │ • PDF export generation                 │
│ • Section vs line approve?  │  │ • Hotels beyond Bardo                     │
│ • Simple customer UX?       │  └──────────────────────────────────────────┘
│ • Delphi section order?     │
└─────────────────────────────┘
```

---

## Step cards (what goes on each numbered node)

| # | Lane | Card title | Subtitle / talking point |
|---|------|------------|--------------------------|
| **①** | Delphi | Definite booking in Delphi | Prospect → definite lifecycle |
| **②** | CS | Bookings list — **Definite** tab | Hotel Bardo only · filter by **arrival date** |
| **③** | CS | Open booking → **Event workspace** | Events + line items by BEO section |
| **④** | CS | **Initiate customer** | Branded email → secure portal link (+ optional code) |
| **⑤** | Customer | **Upload document** | PDF / Word / Excel ≤ 10 MB · Welcome screen |
| **⑥** | AI | **Extract** | ~1–2 min · events + sections + catalog mapping |
| **⑦** | Customer/CS | **Event mapping?** *(diamond)* | Only if doc events ≠ Delphi events |
| **⑧** | Customer/CS | **Three-panel review** | Source PDF \| Sections \| Line items · Approve · Apply |
| **⑨** | CS | **Workspace updated** | Items by section · History / Source tab · audit trail |
| **⑩** | CS | **BEO draft preview** | On-screen only — **not** Delphi export yet |

**Dashed alt path (④ → ⑤):** CS uploads on behalf of customer when they email a file.

**Gate callout (between ⑧ and ⑨):** Orange box — *“Nothing saves to Delphi until CS manager approves.”*

---

## Step ⑧ detail (expand as inset or second mini-frame)

Three equal columns inside one rounded rectangle:

```
┌─────────────────┬─────────────────┬─────────────────┐
│ SOURCE          │ DELPHI SECTIONS │ EXTRACTED LINES │
│ Exact uploaded  │ Setup · F&B ·   │ Approve one     │
│ PDF             │ AV · Beverage…  │ Approve section │
│                 │                 │ Approve all     │
│                 │                 │ Drag to section │
└─────────────────┴─────────────────┴─────────────────┘
         Badges: ✓ Catalog match  ·  ⚠ Needs review
```

---

## Mermaid preview (same layout — paste in mermaid.live to visualize)

```mermaid
flowchart LR
  subgraph META[" "]
    T["ConfServ × Hotel Bardo · May 2026"]
  end

  subgraph L1["Delphi"]
    S1["① Definite booking"]
  end

  subgraph L2["CS portal"]
    S2["② Definite list"]
    S3["③ Event workspace"]
    S4["④ Initiate email"]
    S9["⑨ Items + history"]
    S10["⑩ BEO preview"]
  end

  subgraph L3["Customer"]
    S5["⑤ Upload doc"]
  end

  subgraph L4["AI"]
    S6["⑥ Extract"]
  end

  subgraph REV["Review"]
    S7{"⑦ Event gaps?"}
    S8["⑧ Three panels"]
  end

  S1 -->|"sync pull"| S2
  S2 --> S3 --> S4
  S4 --> S5
  S4 -.->|"CS upload"| S5
  S5 --> S6 --> S7
  S7 -->|yes| S8
  S7 -->|no| S8
  S8 -->|"CS approves"| S9 --> S10

  style S8 fill:#e8f4fc,stroke:#2563eb
  style S10 fill:#f3f4f6,stroke:#9ca3af
```

---

## Color / style (for Miro)

| Element | Style |
|---------|--------|
| Title | Dark blue `#1e3a5f`, white text |
| Step circles ①–⑩ | Blue `#2563eb`, white number, ~48px |
| CS lane | Light blue fill `#eff6ff` |
| Customer lane | Light green fill `#ecfdf5` |
| AI lane | Light purple fill `#f5f3ff` |
| Delphi lane | Light gray fill `#f9fafb` |
| Gate callout | Orange border `#ea580c` |
| Green sticky | Pain → target |
| Yellow sticky | Larissa questions |
| Red sticky | Out of scope |
| Arrows | Solid = main path · Dashed = optional CS upload |

---

## Review checklist

Before creating in Miro, confirm:

- [ ] **10 steps** OK for Barath to say “step 3 of 10”?
- [ ] **Step ⑦** as optional diamond (event mapping) — keep or merge into ⑥?
- [ ] **Three-panel** as one step ⑧ or split into sub-steps?
- [ ] **Sticky notes** placement — bottom OK or move to right sidebar?
- [ ] **Rocket/journey** icon on customer path — yes/no?
- [ ] Anything missing from [`agenda.md`](agenda.md) demo script?

---

## Live board

- **URL:** https://miro.com/app/board/uXjVHOd-buI=/
- **Flow diagram:** steps 1–10 with swimlane clusters (Delphi · CS · Customer · AI · Review)
- **Stickies:** green (pain/target) · yellow (Larissa questions) · red (out of scope)
- **Callouts:** CS approval gate · step 8 three-panel detail
- Use in Larissa session screen share; tweak layout in Miro if needed before the call

*Created 2026-05-26 via Miro MCP from this layout draft.*

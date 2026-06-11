# ConfServ Internal Daily
## 21 May 2026

**Presenter:** Prabudeva  
**Context:** P1 Larissa delivery — **prod live**; T1 portal streamline **ready for dev → main PR**

---

<!-- SLIDE 1 — Title -->

# ConfServ Internal Daily
### 21 May 2026

---

<!-- SLIDE 2 — Agenda -->

# Today’s agenda

1. P1 / P2 / P3 status  
2. **Shipped Thu** — portal roles, bookings UX, bug fix  
3. **Release** — `dev` → `main`  
4. P1 — Larissa path (T1 → T4)  
5. Decisions & actions  

---

<!-- SLIDE 3 — Parent status -->

# 1. Epic status

| Parent | Focus | Thu |
|--------|-------|-----|
| **P1** | Larissa / Bardo initiation | **PROD-1 ✅** · T1 code done · T4 blocked |
| **P2** | Delphi lifecycle | T2 / T3 / T9 |
| **P3** | Event-first extraction | After P1 |

---

<!-- SLIDE 4 — Shipped Thu -->

# 2. Shipped today (engineering)

- **Prod:** `.ai` live — SSO OK  
- **Role URLs:** `url_prefix` — `/:prefix/bookings`  
- **One table:** Bookings = Inbox = CS Jobs  
- **Header:** property breadcrumb + filters in nav  
- **Settings:** Properties · Delphi · Users · DB Tables  
- **Fix:** blank bookings page (render loop)  

**Doc:** `docs/cs-staff-portal-routes.md`

---

<!-- SLIDE 5 — Release -->

# 3. Release path

```
feat/cs-coming-soon-nav  →  dev  →  main
```

| Step | Owner |
|------|-------|
| Merge feature → **dev** | Prabudeva |
| PR **dev → main** | Team approve |
| Prod smoke | Kasun + Prabudeva |

**Not:** feature branch → main directly

---

<!-- SLIDE 6 — P1 -->

# 4. P1 — Larissa delivery

```
PROD-1 ✅ → T1 (sign-off) → T4 (email)
```

| Step | Status |
|------|--------|
| Prod URL | **Done** |
| Portal + bookings UX | **Done** (on dev) |
| Barath sign-off | Pending |
| Larissa email | After T1 + RBAC |

---

<!-- SLIDE 7 — P2 / P3 -->

# 5. P2 & P3 (brief)

**P2 — Delphi lifecycle**  
- Inbox stages: prospect / tentative / definite?  
- Ileana / Eliana email trigger  

**P3 — Extraction (after P1)**  
- Agenda PDF ↔ Delphi events — gap display  

---

<!-- SLIDE 8 — Decisions -->

# 6. Decisions today

1. Approve **dev → main** PR?  
2. Larissa email — when T1 + prod data OK?  
3. Default CS screen = role-prefix bookings?  
4. DB design session for event mapping?  

---

<!-- SLIDE 9 — Actions -->

# 7. Action items

| Owner | Action |
|-------|--------|
| Prabudeva | Merge to **dev**; PR **dev → main** |
| Kasun | Bardo Delphi pull on **prod** |
| Prabudeva | Barath demo `.ai` bookings |
| Prabudeva | Larissa RBAC + email (T4) |

---

*Slides from [`agenda.md`](agenda.md) — EOD 2026-05-21.*

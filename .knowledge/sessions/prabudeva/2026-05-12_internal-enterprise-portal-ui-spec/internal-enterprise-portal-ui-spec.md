# Internal enterprise portal — UI specification (design-agent reference)

Audited implementation: **Git branch `dev-2`**, commit **`8e52b6d`**. This document records **what exists in that tree** (layout, tokens, routing, components). It is **product-agnostic** for downstream design work.

**Audience:** design agents and frontend implementers cloning the **internal/admin** look.

**Note:** **Guest / client** experiences use a different visual language (warmer, brand-forward). This spec is the **internal tool** shell.

---

## 0. Repository facts (audit inputs)

| Item | Value |
|------|--------|
| **Branch** | `dev-2` |
| **Commit** | `8e52b6d` |
| **Stack** | React 18.3, Vite 8, TypeScript 5.9, Tailwind 3.4, React Router 7 |
| **State** | Redux Toolkit 2.11 + RTK Query (`api/apiSlice`) |
| **Entry styles** | `src/index.css` (Tailwind layers + custom component/select/scroll/sidebar classes) |
| **Token config** | `tailwind.config.js` (`darkMode: 'class'`, extended colors / radii / shadows) |
| **Global dark** | `main.tsx`: if `localStorage.oscar_theme === 'dark'` → `document.documentElement.classList.add('dark')` |
| **Icons** | `lucide-react` **^0.577.0** |
| **Charts** | `recharts` ^3.8.1 (used where dashboard/charts exist) |
| **HTML title** | `index.html` document title (product name in source — omit in design handoffs if required) |

---

## 1. Route map (`src/App.tsx`)

| Path | Layout | Screen / behavior |
|------|--------|-------------------|
| `/login` | No `Layout` | SSO + OTP card login |
| `/post-auth` | No `Layout` | OAuth return handler |
| `/` | `Layout` | Default **index** → main list/queue view |
| `/dashboard` | `Layout` | Dashboard |
| `/inquiries/:inquiryId` | `Layout` | **Full-width detail** (no list column); `Layout` hides default `Topbar` on this path |
| `/queue` | `Layout` | Queue |
| `/issues` | `Layout` | Issues |
| `/onboarding` | `Layout` | Onboarding |
| `/admin` | `Layout` | Admin |
| `/properties` | `Layout` | Properties |
| `/settings` | `Layout` | Settings |
| `/support-tickets` | `Layout` | Support tickets |
| `/templates` | `Layout` | Templates list |
| `/user-guides` | `Layout` | User guides |
| `/project-timeline` | `Layout` | **Placeholder** (“Phase 2”) |
| `/template-studio` | `Layout` but **full-bleed** | Template studio (no sidebar layout chrome; footer only) |
| `/template-studio/designer/:templateId` | Same | Designer deep link |

**Global overlays (outside `Layout` children):** `FloatingCreateTicket` wraps routes — hidden on `/login`, `/post-auth`, and any path starting with `/template-studio`.

---

## 2. App shell (`src/layouts/Layout.tsx`)

- **Root:** `h-screen flex overflow-hidden bg-background`.
- **Desktop:** left column = `Sidebar` (`hidden md:flex`, `h-full`, `flex-shrink-0`).
- **Mobile:** `md:hidden` top bar `h-[40px]` + hamburger opens **drawer** (`fixed`, `bg-black/40 backdrop-blur-sm`, sidebar slides from left).
- **`Topbar`** (page title + refresh) renders when **not** on inquiry detail **and** when route is in `PROPERTY_ROUTES`: `['/', '/dashboard', '/templates', '/onboarding', '/settings']` — so **list index, dashboard, templates, onboarding, settings** get the title strip; inquiry detail does not.
- **`template-studio`:** `FULL_SCREEN_ROUTES` — main is `flex-1` scroll, **no sidebar**, `AppFooter` still at bottom.
- **Outlet context:** `{ selectedPropertyIds, selectedPropertyId }` for property-scoped pages; IDs persisted under `localStorage` key `oscar_selected_properties`.
- **Role guard:** `canAccessPath` / `Navigate` to role landing if path not allowed.

---

## 3. Top bar (`src/components/shared/Topbar.tsx`)

- **Container:** `bg-white border-b border-gray-200/60`, inner `min-h-[32px] md:min-h-[40px]`, `px-4 md:px-5`.
- **Title:** `text-[15px] font-semibold text-gray-800` from `PAGE_TITLES[pathname]`; **fallback** string `"Highgate"` for paths **not** in the map (e.g. **`/settings`** is absent from `PAGE_TITLES` today — title falls back).
- **Refresh:** `RefreshCw` `size={13}`, `animate-spin` while invalidating RTK Query tags (`Inquiries`, `Properties`, `Salespersons`, `DORMs`, `Onboarding`).

---

## 4. Sidebar (`src/components/shared/Sidebar.tsx`)

### 4.1 Dimensions & structure

- **Width:** `240px` expanded, **`64px`** collapsed (`transition-all`); **collapse handle** `absolute -right-[14px]` centered vertically, `w-[14px] h-[52px]`, `rounded-r-md`, `shadow-md`.
- **Dark rail:** `bg-slate-900 border-slate-800`; **light rail:** `bg-white border-gray-200` (user-toggle **sidebar theme** is separate from global `html.dark`).
- **Logo row:** `h-[48px]`, border-b; compact logo component, color flips white/black by sidebar theme.
- **Sections:** collapsible **MAIN**, **MANAGE**, **TOOLS**, **ADMIN** — label style `text-[9px] font-semibold uppercase tracking-wider`, `ChevronRight` rotates when expanded.
- **Nav link row:** `text-[12px] font-medium`, `rounded-lg`, `gap-2.5`, padding `px-3 py-2 mx-2` (collapsed: centered icon only).
- **Active link:** `text-sky-500` on label + **Lucide** icon; optional **sky dot** `w-1 h-1 rounded-full bg-sky-500/60` at end.
- **Icon sizing:** **15px** Lucide, **`strokeWidth={1.7}`** on primary nav icons.
- **Properties block** (only on `PROPERTY_ROUTES`): **Building2** header, search field, tree with **checkbox** select-all per cluster, **ChevronRight** expand, **leaf** rows with **2×2** dot, counts, **X** clear.
- **Footer:** sidebar theme **Sun/Moon** (persists `oscar_sidebar_theme`), **LogOut** (MS logout redirect after API call).

### 4.2 Navigation icon mapping (`src/lib/navigation.ts`)

| Key | Label | Lucide icon |
|-----|--------|-------------|
| inquiries | Manage Inquiries | `Inbox` |
| dashboard | Dashboard | `BarChart3` |
| properties | Property Status | `Building2` |
| onboarding | Onboarding | `GraduationCap` |
| settings | Property Settings | `Settings` |
| templates | Templates | `FileStack` |
| support | Support Tickets | `Headphones` |
| guides | User Guides | `BookOpen` |
| user-mgmt | User Management | `Users` |
| timeline | Project Timeline | `CalendarRange` |
| template-studio | Template Studio | `Palette` |

*(Role matrix filters which keys appear — see `ROLE_TAB_KEYS` in the same file.)*

---

## 5. List / queue page — KPI strip & filters (reference: `Inquiries.tsx` + `InquiryFilters.tsx`)

### 5.1 KPI row (when `filtered.length > 0`)

Single row `flex items-stretch gap-3` inside `px-4 pt-3 pb-2 border-b bg-white`. Each tile:

| Tile | Classes (summary) |
|------|-------------------|
| **Active** | `flex-1 rounded-xl px-4 py-2.5 bg-gray-50 border border-gray-200`; label `text-[10px] uppercase text-gray-400`; value `text-[22px] font-semibold text-gray-800 tabular-nums` |
| **Waiting** | Same neutral gray card |
| **Sent to DORM** | `bg-yellow-50 border-yellow-200`; label `text-yellow-500`; value `text-yellow-700` |
| **Proposal to SP** | `bg-orange-50 border-orange-200`; label `text-orange-400`; value `text-orange-700` |
| **Overdue** | If count &gt; 0: `bg-red-50 border-red-200`, label `text-red-400`, value `text-red-600`; else neutral gray |

*(Business logic for counts is domain-specific; the **geometry and color system** above is what matters for replication.)*

### 5.2 Filter strip (`InquiryFilters.tsx`)

- Uses **`fl-inp`** class for compact controls.
- **View mode toggles:** `LayoutList`, `LayoutGrid`, `CalendarDays` in a segmented control (`bg-gray-100 rounded-md p-[2px]`, inner `rounded-[6px]`).
- **Archived vs active:** segmented `rounded-[6px]` `text-[11px]`.
- **Person filter:** **`User`** + **`X`** Lucide; dropdown checkboxes styled `w-3.5 h-3.5` with blue fill when checked.
- **Grouping toggle** (passed as `trailing`): three modes **Flat / Action / Person** — `flex bg-gray-100 rounded-md p-0.5`, buttons `text-[10px]` with **`bg-white shadow-sm`** when active.

### 5.3 Table staging

- Wrapped in **`bg-gray-100 dark:bg-gray-950`** padding area; inner **`rounded-lg border border-gray-200 shadow-sm bg-white dark:bg-gray-900`** (`InquiryTable` + `InquiryPagination`).

---

## 6. Row stage timeline (`src/components/inquiries/InquiryRow.tsx`)

**`PROGRESS_STAGES`** — each entry: `{ key, label, color, colorLight }` for dot + light segment fill:

| Order | Concept | Dot | Light fill |
|------|---------|-----|------------|
| 1 | Received | `#3b82f6` | `#dbeafe` |
| 2 | Outbound request | `#eab308` | `#fef9c3` |
| 3 | Reply | `#a855f7` | `#f3e8ff` |
| 4 | Internal handoff | `#f97316` | `#ffedd5` |
| 5 | Client-facing step | `#ec4899` | `#fce7f3` |
| 6 | Terminal complete | `#22c55e` | `#dcfce7` |

**Table density:** cells use `TD = 'px-1.5 py-0.5 text-[11px]'`. Row chrome uses **`--row-*`** CSS vars from `index.css` (waiting / hover tints).

---

## 7. Detail / workspace (`src/pages/InquiryDetail.tsx`)

### 7.1 Header

- **Back:** `ArrowLeft` in `w-8 h-8 rounded-md hover:bg-gray-100`.
- **Title:** `h1` `text-[15px] font-semibold text-gray-900`.
- **Meta:** `text-[11px]` grays + optional TZ chip `text-[10px] bg-gray-100 px-1.5 py-0.5 rounded`.
- **Property selector:** bordered button **`Building2`**, popover **`w-80`**, **`Trash2`** / **`Plus`** affordances, `text-[12px]` rows.
- **Refresh:** bordered square button **`RefreshCw` `size={14}`** with spin.
- **Status chip:** `text-[11px] font-semibold bg-gray-100 px-3 py-2 rounded-md border border-gray-200`.

### 7.2 “Next” strip

- `border-b bg-gradient-to-b from-slate-50 to-white dark:from-gray-900 dark:to-gray-950`.
- **NEXT** badge: `text-[10px] font-bold uppercase tracking-wider` on white/dark bordered pill.
- Body copy **`text-[12px]` / `text-[11px]`** slate palette.

### 7.3 Stage progress

- **`InquiryPath`** full width under header — Salesforce-style **chevron path** (`clipPath` polygons in loading skeleton mirror production geometry); stage labels come from **`STAGES`** (four high-level phases in this screen).

### 7.4 Main stage body

- **Scroll region** `flex-1 overflow-hidden`; stages **1–4** swap **`StageOne` … `StageFour`** components.
- **Loading skeleton** documents intent: left column **`w-[52%]`** + `border-r` (form / grid), right **flex-1** (tabs + preview-style cards).

### 7.5 Activity sidebar (`ActivitySidebar.tsx`)

- **Closed state:** **`fixed right-0 top-1/2 -translate-y-1/2 z-40`** vertical tab **`bg-slate-800`**, **`Activity`** icon + vertical **“ACTIVITY”** label + **count** badge (`bg-blue-500`, `min-w-[18px]` pill).
- **Open state:** backdrop `top-[52px] bg-black/40 z-[101]`; panel **`sm:w-[360px]`** full height below `52px`, **`shadow-2xl`**, **`translate-x` slide**.
- **Header:** `bg-gray-900`, **`Activity`**, **`RefreshCw`**, **`X`**.

---

## 8. Floating support FAB (`FloatingCreateTicket.tsx`)

- **`fixed right-4 bottom-4 md:right-6 md:bottom-6 z-[2000]`**.
- **`w-10 h-10 md:w-11 md:h-11 rounded-full bg-gray-900 text-white shadow-lg`**; icon **`Headphones` `size={18}`**.
- Parses inquiry id from path **`/^\/inquiries\/(\d+)/`** for modal context.

---

## 9. Auth login (`Login.tsx`)

- **Page:** `min-h-screen` center, `bg-page` (Tailwind `page` token = `#f5f5f7`).
- **Card:** `max-w-sm` responsive, **`rounded-apple-xl shadow-apple-lg`**, **`p-6 sm:p-8 md:p-10`**.
- **Logo** SVG component on card; **heading** `text-lg sm:text-xl font-bold`.
- **Microsoft SSO:** full-width **`rounded-apple`**, **`border-gray-200`**, **`shadow-apple-sm`**, **`min-h-[48px]`**.
- **`OtpLoginForm`** below **OR** divider.

---

## 10. Footer (`AppFooter.tsx`)

- **`border-t`**, background follows **`oscar_sidebar_theme`** ( **`bg-slate-900 border-slate-800`** vs white).
- Dual branding row (vector + raster logo), outbound links, social SVGs (**inline `svg`**, not Lucide).

---

## 11. Global design tokens (`tailwind.config.js` + `src/index.css`)

*(Hex values verified in **`tailwind.config.js`**; dark overrides mostly in **`index.css` **`html.dark`** / **`.dark`** blocks.)*

### 11.1 Semantic colors (light)

- **Canvas:** `background` / `page` **`#f5f5f7`**
- **Text:** `foreground` **`#1d1d1f`**
- **Primary:** **`#0071e3`**, hover **`#0077ED`**
- **Accent fill:** **`#e8f4fd`**
- **Destructive:** **`#ff3b30`**, soft **`#fff0f0`**
- **Success / warning / info:** `#34c759`, `#ff9500`, `#007aff` (+ soft fills)
- **Navy / gold:** `#0f1f3d`, `#c9a84c` (+ light variants)
- **Table:** header `#f9fafb`, selected `#f0f7ff`
- **Stage tokens** in config: `stage.inactive`, `current`, `complete`, `action` (+ `-soft` variants)

### 11.2 Typography

- **Tailwind `fontFamily.sans`:** **Inter** stack.
- **`index.html`** also loads **Plus Jakarta Sans** (available for marketing/heavy headings).
- **Body in CSS:** `14px`, `-0.01em` letter-spacing, smooth rendering.

### 11.3 Radii / shadows

- **`rounded-apple-sm`** 8px, **`rounded-apple`** 12px, **`rounded-apple-lg`** 16px, **`rounded-apple-xl`** 22px.
- Shadows **`apple-*`** and mirrored **`soft-*`** (same numeric feel).

### 11.4 Component utility classes (`@layer components` in `index.css`)

Documented implementations to mirror:

| Class | Role |
|-------|------|
| **`.btn`**, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-outline`, `.btn-destructive`, `.btn-danger-soft`, `.btn-gold`, `.btn-sm`, `.btn-xs` | Buttons with Apple-like primary blue and scale `active` |
| **`.fl-inp`** (+ `.changed`, `.valid`, `.invalid`) | Dense fields, focus ring `0 0 0 3px rgba(0,113,227,0.15)` |
| **`.pill`** | Small rounded-full chips |
| **`.card`**, `.card-hover` | Elevated surfaces |
| **`.sb-*`**, **`.ov-dot`**, **`.sbg-*`** | **Property side panel** (`.sb-panel` **200px** at `md+`) |

### 11.5 Custom select (`.cs-*`)

- Trigger **`12px`** radius, **`cs-sm` / `cs-md`** padding tiers.
- Menu **`14px`** outer radius, **`cs-fade-in`** animation.
- **Split trigger** `.cs-root--split` shares border with trailing icon action `.cs-end-action-*`.

### 11.6 Scroll masking (`.csa-*`)

`.csa-root` / `.csa-content` / `.csa-thumb` — **hidden default scrollbar**, custom overlay thumb `rgba(0,0,0,0.12)`.

---

## 12. `lucide-react` inventory (named imports across `src/`)

**148 distinct icon components** referenced from `lucide-react` under this audit (excluding `LucideProps` / `LucideIcon` **types-only** imports).

<details>
<summary>Full sorted list (click to expand)</summary>

Activity, AlertCircle, AlertTriangle, AlignCenter, AlignJustify, AlignLeft, AlignRight, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd, AlignVerticalJustifyStart, Archive, ArchiveRestore, ArrowDown, ArrowLeft, ArrowLeftRight, ArrowRight, ArrowUp, ArrowUpDown, BarChart3, Blend, Bold, BookOpen, BookText, BoxSelect, Briefcase, BringToFront, Building, Building2, Calendar, CalendarCheck, CalendarDays, CalendarRange, Check, CheckCircle, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Circle, CircleDot, CircleHelp, Clock, Cloud, CloudOff, Columns2, Columns3, Copy, CopyPlus, Crop, DollarSign, Download, Droplet, Equal, ExternalLink, Eye, EyeOff, FileDown, FileImage, FileStack, FileText, Filter, GraduationCap, Grid3X3, Grid3x3, GripVertical, Hand, Headphones, Home, Image, ImagePlus, Inbox, IndentDecrease, IndentIncrease, Info, Italic, Layers, LayoutGrid, LayoutList, LayoutTemplate, LifeBuoy, ListFilter, ListTodo, Loader2, Lock, LogOut, Mail, Maximize2, Menu, MessageSquare, MessageSquareWarning, Minus, Moon, MoreHorizontal, MousePointer2, Move, MoveDiagonal2, Paintbrush, Palette, PanelBottom, PanelLeft, PanelRight, PanelTop, PenLine, PenTool, Pencil, Phone, Pipette, Plus, PlusCircle, Power, Redo2, RefreshCw, RotateCcw, RotateCw, Save, Scan, Search, Send, SendToBack, Settings, Shield, ShieldAlert, ShieldCheck, SlidersHorizontal, Sparkles, Spline, Square, Star, Store, Sun, Table2, Tag, ToggleLeft, ToggleRight, Trash2, TrendingUp, Type, Underline, Undo2, Upload, User, UserCheck, Users, X, Zap, ZoomIn, ZoomOut

</details>

**Concentration:** **Template studio / designer subtree** consumes the majority of unique icons (alignment, panels, transforms, typography). Core **app shell + inquiries** use a smaller recurrent set (**Menu, Search, RefreshCw, Building2, ArrowLeft**, chevrons, **Headphones**, **Inbox**, **BarChart3**, filters **LayoutList / LayoutGrid / CalendarDays**, etc.).

---

## 13. Primary source folders (for deeper dives)

| Path | Contents |
|------|----------|
| `src/pages/` | Route-level screens (15 TSX files) |
| `src/layouts/` | `Layout.tsx` |
| `src/components/shared/` | Sidebar, Topbar, ScrollArea, CustomSelect, ErrorBoundary, FloatingCreateTicket, AppFooter, NavBar, OnboardingStepper |
| `src/components/inquiries/` | List, filters, table, cards, calendar, pagination, overdue filter |
| `src/components/inquiry/` | Stage one–four, detail chrome, **ActivitySidebar**, path, timers, modals |
| `src/components/template-editor/` | Large designer/salesperson editor (icons, panels, overlays) |
| `src/features/auth/` | Login / OTP / MSAL handoff |
| `src/lib/navigation.ts` | Tab definitions + role visibility |
| `src/api/apiSlice.ts` | RTK Query API surface (behavioral coupling) |

---

## 14. Audit limits (honest scope)

Fully traced for this revision:

- Routing, shell, sidebar, top bar, inquiries **KPI + filters + table wrapper**, inquiry **detail header / next strip / stage path / activity sidebar toggles**, **floating ticket** FAB, **login** card, **footer**, **tailwind + global CSS**, **Lucide enumeration**.

**Not** line-by-line: every cell renderer in **`InquiryTable`**, all **dashboard** widgets, **Settings** mega-page sections, entire **template-editor** interaction matrix, **Vitest** or **vite** env.

Re-run extraction after large UI commits: **`git checkout dev-2 && git rev-parse HEAD`**, then refresh §0 and affected sections.

---

*End of specification.*

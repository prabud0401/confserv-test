# ConfServ — meetings

Dated folders for **internal dailies**, **client calls**, and other Conf Serv recordings.

**Agendas & diagrams (from 2026-05-27):** Create on the **ConfServ Miro board** first — [`rules/meeting-agenda-miro.md`](../rules/meeting-agenda-miro.md) · [`reference/miro-boards.md`](../reference/miro-boards.md). Git **`agenda.md`** = short stub + Miro links.

## Internal daily (weekdays)

| Convention | Detail |
|------------|--------|
| **Folder** | `YYYY-MM-DD_conf-serv-internal-daily/` |
| **Agenda (before call)** | **Miro doc** on program board (primary) + **`agenda.md`** stub with links — Barath-facing, non-technical |
| **Slides (optional)** | **`agenda-presentation.md`** — legacy; prefer sharing Miro doc in Teams |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |
| **Summary (after call)** | **`MEETING.md`** — full decisions + **technical** follow-ups and task IDs |
| **Engineering tasks** | [`sessions/prabudeva/2026-05-19-internal-daily-tasks/`](../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) — not duplicated in agenda |
| **Weekends** | No auto folder (Mon–Fri only) |

### Agenda workflow

1. **Morning:** run `new-internal-daily-folder.ps1` (or `-Date YYYY-MM-DD`).
2. **Before call:** create **Miro agenda doc** on ConfServ board; fill **`agenda.md`** with Miro URL + brief summary from prior **`MEETING.md`**.
3. **Present:** share **Miro doc** in Teams (or `agenda-presentation.md` if needed).
4. **After call:** import VTT → write **`MEETING.md`** (technical detail OK); update task session READMEs; add new Miro items to **`reference/miro-boards.md`** if needed.

### Create today’s folder

From this directory in PowerShell:

```powershell
cd "C:\Users\prabu\OneDrive - Blue Ocean Strategic Partners\Prabudeva .Knowledge\.knowledge-BlueoceanSP\projects\.knowledge_confserv\meetings"
.\new-internal-daily-folder.ps1
```

Import a VTT after the call:

```powershell
.\new-internal-daily-folder.ps1 -ImportVtt "D:\Vtts\Con Serv - Internal - daily (2).vtt"
```

Specific date:

```powershell
.\new-internal-daily-folder.ps1 -Date "2026-05-20"
```

### Optional: Task Scheduler (weekday mornings)

1. Create a task that runs **only Monday–Friday**.
2. Action: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "...\meetings\new-internal-daily-folder.ps1"`
3. Working directory: this `meetings/` folder.

The script is idempotent: if today’s folder already exists, it does not overwrite `agenda.md` unless you pass `-Force`.

## Client / other meetings

Use `YYYY-MM-DD_conf-serv-<topic>/` (e.g. `2026-05-18_conf-serv-client-hotel-bardo/`). **Miro agenda doc** on ConfServ board + Git stub; prefer `MEETING.md` + `transcript.vtt` naming used in that folder.

**Board:** https://miro.com/app/board/uXjVHOd-buI=/ — see [`reference/miro-boards.md`](../reference/miro-boards.md).

| Date | Folder |
|------|--------|
| 2026-05-29 | [`2026-05-29_conf-serv-internal-daily/`](2026-05-29_conf-serv-internal-daily/) — Fri — [`MEETING.md`](2026-05-29_conf-serv-internal-daily/MEETING.md) |
| 2026-05-28 | [`2026-05-28_conf-serv-internal-daily/`](2026-05-28_conf-serv-internal-daily/) — Thu — [`agenda.md`](2026-05-28_conf-serv-internal-daily/agenda.md) |
| 2026-06-03 | [`2026-06-03_conf-serv-internal-daily/`](2026-06-03_conf-serv-internal-daily/) — Tue pre-client — [`agenda.md`](2026-06-03_conf-serv-internal-daily/agenda.md) |
| 2026-06-03 | [`2026-06-03_conf-serv-client-hotel-bardo/`](2026-06-03_conf-serv-client-hotel-bardo/) — **Larissa #3 · 11:30** — [`agenda.md`](2026-06-03_conf-serv-client-hotel-bardo/agenda.md) |
| 2026-06-02 | ~~deprecated~~ → use **2026-06-03** — [`README`](2026-06-02_conf-serv-client-hotel-bardo/README.md) |
| 2026-05-27 | [`2026-05-27_conf-serv-delphi-access-ileana/`](2026-05-27_conf-serv-delphi-access-ileana/) — **Ileana · Delphi FLS · 7:45 PM** — [`agenda.md`](2026-05-27_conf-serv-delphi-access-ileana/agenda.md) |
| 2026-05-27 | [`2026-05-27_conf-serv-internal-daily/`](2026-05-27_conf-serv-internal-daily/) — [`agenda.md`](2026-05-27_conf-serv-internal-daily/agenda.md) |
| 2026-05-26 | [`2026-05-26_conf-serv-internal-daily/`](2026-05-26_conf-serv-internal-daily/) — quick pre-Larissa · [`MEETING.md`](2026-05-26_conf-serv-internal-daily/MEETING.md) |
| 2026-05-26 | [`2026-05-26_conf-serv-client-hotel-bardo/`](2026-05-26_conf-serv-client-hotel-bardo/) — **Larissa working session ✅** — [`MEETING.md`](2026-05-26_conf-serv-client-hotel-bardo/MEETING.md) · [`EMAIL-THREAD.md`](2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md) |
| 2026-05-18 | [`2026-05-18_conf-serv-client-hotel-bardo/`](2026-05-18_conf-serv-client-hotel-bardo/) — intro & vision |

## Legacy

Older Markdown digests live under [`transcripts/`](transcripts/).

## Recent internal dailies

| Date | Folder |
|------|--------|
| 2026-06-10 | [`2026-06-10_conf-serv-internal-daily/`](2026-06-10_conf-serv-internal-daily/) (Wed — VTT + [`MEETING.md`](2026-06-10_conf-serv-internal-daily/MEETING.md)) |
| 2026-06-09 | [`2026-06-09_conf-serv-internal-daily/`](2026-06-09_conf-serv-internal-daily/) (Tue — VTT + [`MEETING.md`](2026-06-09_conf-serv-internal-daily/MEETING.md)) |
| 2026-06-08 | [`2026-06-08_conf-serv-internal-daily/`](2026-06-08_conf-serv-internal-daily/) (Mon — VTT) |
| 2026-06-08 | [`2026-06-08_conf-serv-client-hotel-bardo/`](2026-06-08_conf-serv-client-hotel-bardo/) (Mon — Client Call) |
| 2026-06-05 | [`2026-06-05_conf-serv-internal-daily/`](2026-06-05_conf-serv-internal-daily/) (Fri — VTT) |
| 2026-06-04 | [`2026-06-04_conf-serv-internal-daily/`](2026-06-04_conf-serv-internal-daily/) (Thu) |
| 2026-06-03 | [`2026-06-03_conf-serv-internal-daily/`](2026-06-03_conf-serv-internal-daily/) (Tue pre-client — [`agenda.md`](2026-06-03_conf-serv-internal-daily/agenda.md)) |
| 2026-05-29 | [`2026-05-29_conf-serv-internal-daily/`](2026-05-29_conf-serv-internal-daily/) (Fri — VTT + [`MEETING.md`](2026-05-29_conf-serv-internal-daily/MEETING.md)) |
| 2026-05-28 | [`2026-05-28_conf-serv-internal-daily/`](2026-05-28_conf-serv-internal-daily/) (Thu — [`agenda.md`](2026-05-28_conf-serv-internal-daily/agenda.md)) |
| 2026-05-27 | [`2026-05-27_conf-serv-internal-daily/`](2026-05-27_conf-serv-internal-daily/) (Wed — [`agenda.md`](2026-05-27_conf-serv-internal-daily/agenda.md)) |
| 2026-05-25 | [`2026-05-25_conf-serv-internal-daily/`](2026-05-25_conf-serv-internal-daily/) (Mon — VTT + [`MEETING.md`](2026-05-25_conf-serv-internal-daily/MEETING.md)) |
| 2026-05-22 | [`2026-05-22_conf-serv-internal-daily/`](2026-05-22_conf-serv-internal-daily/) (Fri — VTT + [`MEETING.md`](2026-05-22_conf-serv-internal-daily/MEETING.md)) |
| 2026-05-21 | [`2026-05-21_conf-serv-internal-daily/`](2026-05-21_conf-serv-internal-daily/) (Thu — VTT + [`MEETING.md`](2026-05-21_conf-serv-internal-daily/MEETING.md)) |
| 2026-05-20 | [`2026-05-20_conf-serv-internal-daily/`](2026-05-20_conf-serv-internal-daily/) (Wed — VTT + MEETING.md) |
| 2026-05-19 | [`2026-05-19_conf-serv-internal-daily/`](2026-05-19_conf-serv-internal-daily/) (Tue — VTT + MEETING.md) |
| 2026-05-18 | [`2026-05-18_conf-serv-internal-daily/`](2026-05-18_conf-serv-internal-daily/) |
| 2026-05-12 | [`2026-05-12_conf-serv-internal/`](2026-05-12_conf-serv-internal/) |
| 2026-05-11 | [`2026-05-11_conf-serv-internal-daily/`](2026-05-11_conf-serv-internal-daily/) |
| 2026-05-07 | [`2026-05-07_conf-serv-internal-daily/`](2026-05-07_conf-serv-internal-daily/) |

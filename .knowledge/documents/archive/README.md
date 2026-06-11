# archive/

Long-lived dumps (API discovery JSON, KT review exports, etc.).

## v0-prototype

The old snapshot that contained embedded `frontend.highgate_conference_services` / `backend.highgate_conference_services` trees **has been removed** from this workspace. If an empty `v0-prototype` directory still appears here, Windows may report it as “in use.” Close tools that have that path open, then from a command prompt:

```bat
cd /d "D:\BlueOcean main\ConfServ\backend.highgate_conference_services\.knowledge\archive"
rd /s /q v0-prototype
```

Active code: Django project root is **`../..`** (same repo as this `.knowledge` folder). React app: **`../../../frontend.highgate_conference_services/`**.

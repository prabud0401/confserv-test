# Creates a weekday Conf Serv internal-daily meeting folder with agenda.md.
# Usage:
#   .\new-internal-daily-folder.ps1
#   .\new-internal-daily-folder.ps1 -Date 2026-05-20
#   .\new-internal-daily-folder.ps1 -ImportVtt "D:\Vtts\Con Serv - Internal - daily (2).vtt"
#   .\new-internal-daily-folder.ps1 -Force

param(
    [DateTime]$Date = (Get-Date),
    [string]$ImportVtt = "",
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$meetingsRoot = $PSScriptRoot
$templatePath = Join-Path $meetingsRoot "_templates\agenda.md"
$presTemplatePath = Join-Path $meetingsRoot "_templates\agenda-presentation.md"

if (-not (Test-Path $templatePath)) {
    throw "Missing template: $templatePath"
}

$day = $Date.Date
if ($day.DayOfWeek -eq [DayOfWeek]::Saturday -or $day.DayOfWeek -eq [DayOfWeek]::Sunday) {
    Write-Host "Skipping weekend ($($day.ToString('yyyy-MM-dd')) $($day.DayOfWeek))."
    exit 0
}

$slug = "{0:yyyy-MM-dd}_conf-serv-internal-daily" -f $day
$folder = Join-Path $meetingsRoot $slug
$agendaPath = Join-Path $folder "agenda.md"
$readmePath = Join-Path $folder "README.md"
$vttPath = Join-Path $folder "conf-serv-internal-daily.vtt"

if ((Test-Path $folder) -and -not $Force -and (Test-Path $agendaPath)) {
    Write-Host "Folder already exists: $folder"
} else {
    New-Item -ItemType Directory -Force -Path $folder | Out-Null

    $weekday = $day.ToString("dddd")
    $dateIso = $day.ToString("yyyy-MM-dd")
    $agendaBody = Get-Content -LiteralPath $templatePath -Raw -Encoding UTF8
    $agendaBody = $agendaBody.Replace("{{DATE}}", $dateIso)
    $agendaBody = $agendaBody.Replace("{{WEEKDAY}}", $weekday)
    $titleOld = "# Conf Serv - internal daily agenda"
    $titleNew = "# Conf Serv - internal daily agenda ($dateIso)"
    if ($agendaBody.Contains($titleOld)) {
        $agendaBody = $agendaBody.Replace($titleOld, $titleNew)
    }
    Set-Content -LiteralPath $agendaPath -Value $agendaBody -Encoding UTF8

    $presPath = Join-Path $folder "agenda-presentation.md"
    if ((Test-Path $presTemplatePath) -and (-not (Test-Path $presPath))) {
        $dateDisplay = $day.ToString("d MMMM yyyy")
        $presBody = Get-Content -LiteralPath $presTemplatePath -Raw -Encoding UTF8
        $presBody = $presBody.Replace("{{DATE}}", $dateIso)
        $presBody = $presBody.Replace("{{WEEKDAY}}", $weekday)
        $presBody = $presBody.Replace("{{DATE_DISPLAY}}", $dateDisplay)
        Set-Content -LiteralPath $presPath -Value $presBody -Encoding UTF8
    }

    $createdOn = Get-Date -Format "yyyy-MM-dd"
    $readmeLines = @(
        "# Conf Serv - Internal daily ($dateIso)"
        ""
        "| Item | Location |"
        "|------|----------|"
        "| **Agenda (Barath-facing)** | [agenda.md](agenda.md) - non-technical |"
        "| **Slides (Teams / PPT)** | [agenda-presentation.md](agenda-presentation.md) |"
        "| Transcript (after call) | conf-serv-internal-daily.vtt |"
        "| Summary (after call) | MEETING.md - technical follow-ups OK |"
        ""
        "Created by meetings/new-internal-daily-folder.ps1 on $createdOn."
        "Fill agenda from prior MEETING.md - see meetings/README.md Agenda workflow."
    )
    Set-Content -LiteralPath $readmePath -Value ($readmeLines -join "`n") -Encoding UTF8

    Write-Host "Created: $folder"
}

if ($ImportVtt) {
    if (-not (Test-Path -LiteralPath $ImportVtt)) {
        throw "VTT not found: $ImportVtt"
    }
    Copy-Item -LiteralPath $ImportVtt -Destination $vttPath -Force
    Write-Host "Imported transcript: $vttPath"
}

Write-Host "Next: edit agenda.md; after the call add MEETING.md and/or -ImportVtt."

# BoomPop banquet & catering (Ash)

Paste **mirror copies** of SharePoint originals here when you sync from Ash (BEO packs, Delphi exports, banquet notes).

This folder does **not** affect the Django preset workbook: live ground truth comes from Salesforce via:

```bash
cd backend.highgate_conference_services
python manage.py export_delphi_booking_preset_workbook --org highgate --search-name "BoomPop"
# then re-run with --booking-id <18-char Id>
```

Cross-reference Hassan’s mapping workbook at:

`/.knowledge/reference/beo-mapping/BoomPop_BEO_Mapping_FINAL_CALL_ALIGNED.xlsx`

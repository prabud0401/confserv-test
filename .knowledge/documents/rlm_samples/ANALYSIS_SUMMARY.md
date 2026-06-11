# RLM Sample Bookings Analysis — Hotel Bardo Savannah (Property 40)

## 8 User-Specified Sample Bookings (Delphi Pull)

| ID | Booking Name | Property | Events | Items | Status |
|----|-------------|----------|--------|-------|--------|
| 59 | BoomPop for GiddyUp | Hotel Bardo Savannah | 24 | 114 | Has items |
| 60 | Carver 40th Celebration | Hotel Bardo Savannah | 17 | 184 | Has items |
| 61 | 2025 Clin Micro Open | Hotel Bardo Savannah | 10 | 66 | Has items |
| 69 | Emerald – SLDM | Hotel Bardo Savannah | 19 | 0 | No items in Delphi |
| 79 | Medrio Sales Kickoff 2025 | Hotel Bardo Savannah | 19 | 50 | Has items |
| 56 | Naturals2Go Training October | Hotel Bardo Savannah | 29 | 25 | Already in DB |
| 80 | Seven Figure Founder Retreat | Hotel Bardo Savannah | 6 | 0 | No items in Delphi |
| 82 | VWT Academy | Hotel Bardo Savannah | 45 | 0 | No items in Delphi |

**4 bookings with real event items for analysis: 59, 60, 61, 79**

## BEO Section Distribution (Bookings with Items)

| Section | 60 Carver | 61 Clin Micro | 79 Medrio | 59 BoomPop |
|---------|-----------|---------------|-----------|------------|
| Food | 75 | 29 | 29 | 58 |
| Beverage | 48 | 10 | 4 | 8 |
| Setup | 36 | 9 | 11 | 31 |
| Additional | 24 | 12 | 6 | 13 |
| AudioVisual | 1 | 6 | 0 | 4 |
| **Total** | **184** | **66** | **50** | **114** |

## Item Type Distribution

| item_type | 60 | 61 | 79 | 59 |
|-----------|----|----|-----|-----|
| Text | 69 | 33 | 11 | 31 |
| Item | 88 | 14 | 16 | 57 |
| Simple Menu | 24 | 19 | 22 | 19 |
| Detailed Menu | 3 | 0 | 1 | 7 |

## Catalog Match Rate

| Booking | With catalog ref | Without | Match rate |
|---------|-----------------|---------|------------|
| 60 Carver | 172 | 12 | 93.5% |
| 61 Clin Micro | 61 | 5 | 92.4% |
| 79 Medrio | 47 | 3 | 94.0% |
| 59 BoomPop | 100 | 14 | 87.7% |

## Key Findings

### 1. Property catalog has NO beo_section
All 514 `property_items` have `beo_section = NULL`. Section inference MUST come from:
- `revenue_classification` → `section_rev_classes` mapping (primary)
- `item_category_name` → hardcoded fallback (secondary)

### 2. Stable BEO section vocabulary (closed set)
All event items use exactly 5 sections: Setup, Food, Beverage, AudioVisual, Additional

### 3. Section → Revenue Class mapping
| Section | Revenue Classes |
|---------|----------------|
| Setup | Function Room Rental, Resource |
| Food | Food |
| Beverage | Beverage, Beverage - Liquor (HBS), Beverage (No Liquor), MOFP - Liquor |
| AudioVisual | Audio Visual |
| Additional / Additional Items | Other, Administrative Fee, Audio Visual, Resource |
| Events (packages) | Food, Beverage, Audio Visual, Function Room Rental, Administrative Fee, Other, Resource, MOFP - Liquor |
| Billing | Administrative Fee, Billing |

### 4. Orphan catalog references
- 108 unique `item_reference_salesforce_id` values in event items don't match any of the 514 catalog items
- Heavy in bookings 51 (December) and 59 (BoomPop)
- Likely menu/package SKUs not synced

### 5. Most frequently used catalog items (resolved)
1. Special Set - See Diagram (49 uses)
2. Wastebasket - Large (42)
3. ** SPECIAL DIETARY NOTES ** (21)
4. ** AUDIO VISUAL NOTES ** (21)
5. Refresh Existing Set from Previous Day (21)
6. Existing Set (21)
7. Water Station in back (19)
8. REGISTRATION (17)
9. Refresh Existing Set (17)
10. Set: Double-sided buffet (12)

## RLM Improvements Applied

1. **Section grouping fix**: `_group_items_by_section()` now infers section from `revenue_classification` → `section_rev_classes` → `item_category_name` fallback
2. **Closed section vocabulary**: Prompts use the 5 known sections as labels
3. **Item type awareness**: Text lines = setup/notes, Item/Menu = pricing/F&B
4. **Catalog resolution**: Match by name + classification, flag non-catalog items

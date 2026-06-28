# Question Bank Final PDF Sync Audit

Source of truth: `Geography_All_Units_Best_Source_Checked_Final.pdf`

Audit date: 2026-06-28

## Current Status

This is an in-progress data sync audit. The project UI was not changed.

Completed so far:
- Created required backup: `data/questions.backup-before-final-sync.js`.
- Added `tools/extract_pdf_pages.py`.
- Exported all 76 final-PDF pages to `assets/pages/geography-final-page-001.png` through `assets/pages/geography-final-page-076.png`.
- Added Unit 3 Test A/B records from final PDF pages 20-28, including map-label records and page-image bindings.
- Added Unit 4 Test A/B records from final PDF pages 30-37, including map-label records and page-image bindings.
- Rebuilt Unit 10 records from final PDF pages 71-76 with normalized IDs, `testVersion`, `sourcePdf`, `sourcePage`, answer source, and map image fields.
- Added Unit 8 exclusion record in `EXCLUDED_QUESTIONS`.

Not completed yet:
- Units 1 and 2 now have normalized IDs/source metadata, but still need final visual recheck against PDF pages.
- Units 5, 6, 7, and 9 now have normalized IDs/source metadata and final-PDF map page bindings, but still need final visual answer recheck against PDF pages.
- All current QUESTION_BANK records now include sourcePdf, sourcePage, and testVersion.
- Some Unit 3 and Unit 4 answers use `confidence: "medium"` because the PDF contains handwritten/partially corrected answers; these should be manually reviewed before relying on them as the final exam source.

## PDF Coverage By Unit

| Unit | Final PDF pages | Final PDF status | Current QUESTION_BANK count | Sync status |
| --- | ---: | --- | ---: | --- |
| Unit 1 | 2, 4-9 | Complete A/B source listed | 14 | Metadata normalized; needs final visual recheck |
| Unit 2 | 3, 11-18 | Complete A/B source listed | 29 | Metadata normalized; needs final visual recheck |
| Unit 3 | 10, 20-28 | Complete replacement source listed | 98 | Added; needs manual review for medium-confidence answers and map crops |
| Unit 4 | 19, 30-37 | Complete A/B source listed | 84 | Added; needs manual review for medium-confidence answers and map crops |
| Unit 5 | 29, 39-45 | Complete A/B source listed | 54 | Metadata normalized; needs final visual recheck |
| Unit 6 | 38, 47-54 | Complete A/B source listed | 31 | Metadata normalized; needs final visual recheck |
| Unit 7 | 46, 56-61 | Complete A/B source listed | 26 | Metadata normalized; needs final visual recheck |
| Unit 8 | 55, 63 | Partial only, not tested | 0 | Excluded |
| Unit 9 | 62, 65-69 | Most complete source listed | 30 | Metadata normalized; needs final visual recheck |
| Unit 10 | 64, 70-76 | U10A complete; U10B corrected wrong-question sheet | 55 | Synced |

## Current QUESTION_BANK Counts

Total records in `QUESTION_BANK`: 421

| Unit | Count |
| --- | ---: |
| Unit 1 | 14 |
| Unit 2 | 29 |
| Unit 3 | 98 |
| Unit 4 | 84 |
| Unit 5 | 54 |
| Unit 6 | 31 |
| Unit 7 | 26 |
| Unit 8 | 0 |
| Unit 9 | 30 |
| Unit 10 | 55 |

## Missing Questions

No whole included unit is currently empty.

Remaining mismatch risk:
- Units 1, 2, 5, 6, 7, and 9 were created from earlier source files and have not yet been fully reconciled against `Geography_All_Units_Best_Source_Checked_Final.pdf` page images.
- 0 existing records still lack one or more of the new required metadata fields: `sourcePdf`, `sourcePage`, and `testVersion`.

## Extra Questions

No old questions were moved to `REMOVED_QUESTIONS` yet.

This does not prove there are no extra questions. Extra-question detection still needs to be completed for Units 1, 2, 5, 6, 7, and 9.

## Answer Corrections Made

Unit 3 was added from final PDF pages 20-28:
- Test A pages 20-24 were converted into pure text/map-label records.
- Test B pages 25-28 were converted into pure text/map-label records.
- Medium-confidence records use standardized geography answers when student answers were crossed out, partially wrong, or only indirectly corrected.

Unit 4 was added from final PDF pages 30-37:
- Test A pages 30-33 were converted into pure text/map-label records.
- Test B pages 34-37 were converted into pure text/map-label records.
- Map labels use teacher-checked map tables.
- Short-answer and long-response items with partial credit use standardized geography wording and medium confidence.

Unit 10 was rebuilt from final PDF pages 71-76:
- Unit 10A map labels 1-10 use final PDF page 71 typed answers.
- Unit 10A Q2-Q21 use final PDF pages 72-73 typed answers.
- Unit 10 corrected Map Set B labels 1-10 use final PDF page 74 corrected labels.
- Unit 10B-corrected Q7-Q21 use final PDF pages 75-76 corrected wrong-question sheet answers.

## Excluded Questions

Unit 8 is excluded from normal practice:
- Reason: teacher said Unit 8 is not on the final.
- Final PDF only includes partial Unit 8/East Asia source material.
- Added to `EXCLUDED_QUESTIONS` as `excluded-u8-partial-source`.

## Manual Review Questions

Existing `UNREADABLE_QUESTIONS` count: 5

Manual review still required:
- Unit 1 map/writing pages from final PDF pages 4-9 remain in manual review/unreadable records; existing Unit 1 text records now have final PDF metadata.
- Unit 3 medium-confidence records: 20 records should be reviewed against the PDF before final exam use.
- Unit 4 medium-confidence records: 15 records should be reviewed against the PDF before final exam use.
- Unit 5 records need final visual answer recheck against pages 39-45.
- Unit 6 records need final visual answer recheck against pages 47-54.
- Unit 7 records need final visual answer recheck against pages 56-61.
- Unit 9 records need final visual answer recheck against pages 65-69, with care not to include Unit 8 content.

## Map Sets

Current map sets in `QUESTION_BANK`:

| Map set | Count | Image status |
| --- | ---: | --- |
| Unit 2 Latitude Lines | 5 | Needs final PDF image check |
| Unit 5 Map Set A | 10 | Bound to final PDF page image; needs crop/visual recheck |
| Unit 5 Map Set B | 10 | Bound to final PDF page image; needs crop/visual recheck |
| Unit 6 Africa South of the Sahara Map A | 12 | Bound to final PDF page image; needs crop/visual recheck |
| Unit 7 South Asia Map A | 12 | Bound to final PDF page image; needs crop/visual recheck |
| Unit 9 Southeast Asia Map | 10 | Bound to final PDF page image; needs crop/visual recheck |
| Unit 10 Map Set A | 10 | Bound to final PDF page image; needs crop |
| Unit 10 Corrected Map Set B | 10 | Bound to final PDF page image; needs crop |
| Unit 3A United States and Canada Map | 7 | Bound to final PDF page image; needs crop |
| Unit 3A Middle America and Caribbean Map | 6 | Bound to final PDF page image; needs crop |
| Unit 3A Latin America Political Map | 8 | Bound to final PDF page image; needs crop |
| Unit 3B United States and Canada Map | 7 | Bound to final PDF page image; needs crop |
| Unit 3B Middle America and Caribbean Map | 6 | Bound to final PDF page image; needs crop |
| Unit 3B Latin America Political Map | 8 | Bound to final PDF page image; needs crop |
| Unit 4A Europe Map | 10 | Bound to final PDF page image; needs crop |
| Unit 4B Europe Map | 10 | Bound to final PDF page image; needs crop |

Map images added in this sync:
- `assets/maps/u2-main-world-latitude-map.png`
- `assets/maps/u3-a-us-canada-map.png`
- `assets/maps/u3-a-latin-america-map.png`
- `assets/maps/u3-b-us-canada-map.png`
- `assets/maps/u3-b-latin-america-map.png`
- `assets/maps/u4-a-europe-map.png`
- `assets/maps/u4-b-europe-map.png`
- `assets/maps/u5-a-north-africa-southwest-asia-central-asia-map.png`
- `assets/maps/u5-b-north-africa-southwest-asia-central-asia-map.png`
- `assets/maps/u6-a-africa-south-of-sahara-map.png`
- `assets/maps/u7-a-south-asia-map.png`
- `assets/maps/u9-main-southeast-asia-map.png`
- `assets/maps/u10-a-oceania-map.png`
- `assets/maps/u10-b-corrected-oceania-map.png`

## Automated Structural Audit

Command run:

```bash
node tools/audit_question_bank.js
node tools/validate_questions.js
```

Latest result:
- `QUESTION_BANK` total: 421.
- Included normal units present: 1, 2, 3, 4, 5, 6, 7, 9, 10.
- Unit 8 in normal bank: 0.
- `EXCLUDED_QUESTIONS` records: 1.
- Map-label records: 141.
- Missing map images: 0.
- Missing `sourcePdf` / `sourcePage` / `testVersion`: 0.
- ID format errors: 0.
- Multiple-choice answer-letter mismatch: 0.
- Structural audit errors: 0.
- Structural audit warnings: 0.

This proves the current bank passes structural consistency checks. It does not prove final answer correctness for scanned handwritten pages; those remain listed under manual review/final visual recheck.

## Runtime Syntax Checks

Commands run:

```bash
node --check data/questions.js
node --check game.js
```

Latest result:
- `data/questions.js`: syntax OK.
- `game.js`: syntax OK.
- `tools/validate_questions.js`: passed with 421 questions and 5 unreadable records.
- `tools/audit_question_bank.js`: passed with 0 structural errors and 0 structural warnings.

Browser automation note:
- Playwright is not available in the current local Node environment, so this pass did not include a real browser click-through test.

## Final Sync Summary

- Total questions in final PDF: not fully proven yet because several scanned units still require visual extraction/recheck.
- Total questions in QUESTION_BANK: 421.
- Units included in normal bank now: 1, 2, 3, 4, 5, 6, 7, 9, 10.
- Units missing from normal bank: none as whole units, but Units 1/2/5/6/7/9 still need final-PDF reconciliation.
- Units excluded: Unit 8.
- Map sets: 16 current sets.
- Missing / manual review: final visual answer recheck for Units 1/2/5/6/7/9, Unit 3 and Unit 4 medium-confidence answers, and map crops/checks.
- Removed old questions: none moved yet.
- Questions with medium/low confidence: 62 current records.

## Next Data-Sync Steps

1. Visually recheck Units 1, 2, 5, 6, 7, and 9 against final PDF page images now that IDs/source metadata are normalized.
2. Manually review Unit 3 and Unit 4 medium-confidence answers against the PDF and teacher corrections.
3. Move any records not found in the final PDF to REMOVED_QUESTIONS.
4. Crop map-only images from `assets/pages/` into `assets/maps/` where possible.







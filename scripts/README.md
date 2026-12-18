# Scripts

## Run and test helpers

| Script | Purpose |
|---|---|
| `start-backend.ps1` | Load your local `.env`, build the backend jar if needed (or with `-Build`) and start it |
| `local_review.py` | Verify, back up, run isolated PostgreSQL tests or start the packaged backend |
| `smoke_api.py` | Smoke-test the live REST API |
| `browser_smoke.cjs`, `application_attachments_smoke.cjs` | Browser smoke tests of the running UI (Playwright) |
| `stage_reference.py`, `test_stage_reference.py` | Stage sanitized reference data from the original archive, and its unit tests |
| `reset-local-demo-data.sql` | Historical demo reset (read the warning in the technical reference before use) |

## Report and evidence generators

The remaining scripts (`build_review_reports.py`, `build_registration_records.py`, `finish_review.py`, `finalize_*_deck.mjs`, `registration_*`, `render_word.ps1`, `sanitize_registration_evidence.py`) generated the review documents and evidence once, during Sprint 2. They use machine-specific Office and browser paths and are kept for traceability only.

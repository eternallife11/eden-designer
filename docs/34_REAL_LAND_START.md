# Start from your real land

The implementation under review is 922451c182f9492d5371a6aeaca12f4a96b9e2e0, based on the pilot at 6945cc1. Open Quick Start or Photo plan and expand the base-map guide. To test the planning tools, upload an image you can use, save it, open Compare, mark a reference length and save the scale.

| Status | Evidence |
| --- | --- |
| PASS | Production Chromium at 390 × 860 and 1280 × 860 in en, pt-BR and pt-PT. Expanded Quick Start help by keyboard and Photo plan help by touch or click. Uploaded a sample WebP, calibrated a reference, saved A and B, edited A, reloaded and compared the scenario counts. Switched language and reopened the saved comparison. |
| PASS | Frontend tests, 175 across 25 suites. Production build using the CI workflow's build settings. The existing dynamic dependency warning remains. Chromium loaded the shipped MapLibre worker and enabled map saving. |
| PASS | Versioned smoke script against the production bundle, FastAPI and disposable MongoDB on loopback. Matched the application SHA and exercised project access checks, Portuguese local Mentor and export. |
| NOT TESTED | Public preview of this revision, physical devices, native Portuguese and consultant review. |

Panel wording is a draft for Benjy. The IPR Atlas link returned HTTP 500 in the provider check. DGT returned HTTP 200. Specific access tiers, prices and dataset resolutions await confirmation. The closing sentence distinguishes measuring a reference length from surveying a boundary. No consented example material was present in the checkout.

Use the sample review instructions and verify the SHA with scripts/review-smoke.sh before sending a pilot link. Ask the Portuguese reader to check terminology, the beginner to find and calibrate a base image, and the consultant to compare two saved scenarios.

# HERY AI VIDEO GENERATOR

Starter website and queue bridge for a self-hosted video-generation workflow.

## Current scope
- Web form for prompt, duration, aspect ratio and target resolution.
- Cloudflare Worker API for job creation/status.
- Google Colab runner interface (GPU runtime is started manually).
- R2-compatible result storage design.

## Important limitations
This repository is **not yet a working video-generation service**. A real video model and its inference pipeline still need to be selected, installed, licensed, and tested. The target of 1080p / 60 seconds is not guaranteed on free GPU resources.

Before public launch, implement and test:
- User authentication and per-user job authorization.
- Server-side credit ledger, reservation, success charge and failure refund.
- Payment provider and subscription verification.
- Rate limiting, abuse prevention, upload validation and private video delivery.
- Queue reliability, concurrency controls, cleanup and cost limits.

Do not put API secrets or Colab tokens in frontend files or commit them to GitHub.

## Separate deployment
Deploy this project as a **new** Cloudflare Worker with its own KV namespace and R2 bucket. Do not reuse or modify the existing HERY AUTO INCOME AI V3 Worker, OAuth secrets, or storage bindings.

See `docs/SETUP.md` for the starter setup.

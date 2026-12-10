# HERY AI VIDEO GENERATOR

Starter website and queue bridge for a self-hosted video-generation workflow.

## Current scope
- Email/password registration and login through Firebase Authentication.
- Email verification required before API access.
- Cloudflare Worker validates Firebase ID tokens and scopes job reads to their owner.
- Web form for prompt, duration, aspect ratio and target resolution.
- Google Colab runner interface and R2-compatible result storage design.

## Setup
See `docs/SETUP.md` for Firebase email authentication and Cloudflare configuration.

## Important limitations
This repository is **not yet a working video-generation service**. A real video model and its inference pipeline still need to be selected, installed, licensed, and tested. The target of 1080p / 60 seconds is not guaranteed on free GPU resources.

Before public launch, implement server-side credit ledger, payment verification, rate limiting, abuse prevention, upload validation, private video delivery, queue reliability, concurrency controls and cost limits.

Do not put service-account private keys, Colab tokens or other secrets in frontend files or commit them to GitHub. Deploy as a separate Cloudflare Worker with its own KV and R2 resources. Do not modify the existing HERY AUTO INCOME AI V3 Worker.

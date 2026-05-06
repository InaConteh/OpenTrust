---
name: technical-md
description: Reads Technical.md at the repository root and executes the technical stack and integration instructions for OpenTrust (Next.js PWA, Convex, Ollama, MOSIP deep hook, National Payment Switch, float cycle). Use when working on OpenTrust backend/frontend integration or when the user mentions Technical.md.
disable-model-invocation: true
---

# Technical.md

Read and execute.

## Workflow

1. Open `Technical.md` in the repository root (same folder as `package.json`).
2. Apply its constraints to implementation decisions (stack choices, staged MOSIP, SMS OTP via payment-switch rails, float timing).
3. When instructions conflict with generic advice, prefer `Technical.md` for this project.

Referenced file: [Technical.md](../../../Technical.md)

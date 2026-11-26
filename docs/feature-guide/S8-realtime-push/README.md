# S8 — Realtime and push

<dl><dd>

- Sprint 8 · 2 weeks · backend 11h of the sprint's 49h · [all sprints](../README.md) · iOS side: [S8 iOS](https://github.com/DAMHONGDUC/site_log_swift_ui/blob/main/docs/feature-guide/S8-realtime-push-quality/README.md)

</dd></dl>

## Contents

<dl><dd>

1. [Overview](#a-overview)
2. [Tasks](#b-tasks)
3. [Done](#c-done)
4. [Self-check](#d-self-check)

</dd></dl>

## A. Overview

<dl><dd>

- **Goal:** the server tells the app what it knows first — completed, verified, failed — over a socket and, when the app is closed, a push. F17 has no backend work.
- **Demo:** 50 photos upload; the list turns "verified" live; with the app closed, a notification arrives when the last one is verified.

| Guide | Builds | Hours |
|---|---|---|
| [F15 Realtime](F15-realtime.md) | Hub, `/ws`, verify worker, abandoned uploads, worker container | 8 |
| [F16 Push](F16-push.md) | `devices`, FCM sender, push on session verified | 3 |

```mermaid
flowchart LR
    API["api: complete"] -->|"pg_notify"| PG[("Postgres")]
    W["worker: verify"] -->|"pg_notify"| PG
    PG -->|"LISTEN"| Hub["hub in api"] -->|"WSS"| App["app (open)"]
    W -->|"FCM"| Phone["app (closed)"]
```

</dd></dl>

## B. Tasks

<dl><dd>

| Task | What | Guide | Hours | Status |
|---|---|---|---|---|
| F15.1 | Hub | [F15 §B](F15-realtime.md#b-hub) | 2 | not start |
| F15.2 | `/ws` route, app, main | [F15 §C](F15-realtime.md#c-websocket-route) | 2 | not start |
| F15.3 | Worker: verify, abandoned (split: claim · hash · loop) | [F15 §D](F15-realtime.md#d-worker) | 2.5 | not start |
| F15.4 | Worker container, tests | [F15 §E](F15-realtime.md#e-run-the-worker-on-the-server) | 1.5 | not start |
| F16.1 | Firebase setup, devices | [F16 §B–C](F16-push.md#b-firebase-setup) | 1.5 | not start |
| F16.2 | Sending, tests | [F16 §D](F16-push.md#d-sending) | 1.5 | not start |

</dd></dl>

## C. Done

<dl><dd>

- [ ] `npm test` green; staging runs `api`, `worker`, `caddy`
- [ ] The iOS F15 demo shows "verified" without polling; the F16 push arrives on an iPhone and an Android phone

</dd></dl>

## D. Self-check

<dl><dd>

- The socket was down for 2 minutes. How does the app learn what it missed?
- Why is a push sent per session, not per photo?

</dd></dl>

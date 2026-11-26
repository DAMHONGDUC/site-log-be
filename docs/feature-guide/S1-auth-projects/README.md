# S1 — Auth and projects

<dl><dd>

- Sprint 1 · 2 weeks · backend 7h of the sprint's 56h · [all sprints](../README.md) · iOS side: [S1 iOS](https://github.com/DAMHONGDUC/site_log_swift_ui/blob/main/docs/feature-guide/S1-auth-projects/README.md)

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

- **Goal:** the backend knows the caller; the project tables exist for F04.
- **Demo:** the app signed in against staging: a call without a token gets `401`; `DELETE /account` from the app deletes the Firebase user.

| Guide | Builds | Hours |
|---|---|---|
| [F02 Auth](F02-auth.md) | `requireUser`, S3 storage, `DELETE /account`, dev token script | 4 |
| [F03 Projects](F03-projects.md) | `0001_projects.sql`, registry entries | 3 |

```mermaid
flowchart LR
    App["iOS app"] -->|"Bearer ID token"| RU["requireUser"]
    RU --> FB["Firebase"]
    RU --> Acc["DELETE /account"]
    Acc --> S3[("S3 uid/…")]
    Acc --> PG[("projects · locations · sessions")]
```

</dd></dl>

## B. Tasks

<dl><dd>

| Task | What | Guide | Hours | Status |
|---|---|---|---|---|
| F02.1 | `requireUser` | [F02 §B](F02-auth.md#b-token-check) | 1 | not start |
| F02.2 | S3 storage | [F02 §C](F02-auth.md#c-s3-storage) | 1 | not start |
| F02.3 | `DELETE /account` | [F02 §D](F02-auth.md#d-account-deletion) | 1 | not start |
| F02.4 | Real Firebase, token script, tests | [F02 §E](F02-auth.md#e-run-it-with-real-firebase) | 1 | not start |
| F03.1 | `0001_projects.sql` | [F03 §B](F03-projects.md#b-migration) | 2 | not start |
| F03.2 | Registry entries, tests | [F03 §C](F03-projects.md#c-registry) | 1 | not start |

</dd></dl>

## C. Done

<dl><dd>

- [ ] `npm test` green; staging deployed and migrated
- [ ] The app's sign-in works against staging; a request without a token is `401`

</dd></dl>

## D. Self-check

<dl><dd>

- Why is a revoked token caught on the next request, not when it expires an hour later?
- Two users both have a project with the same id. Why can that never happen, and what stops a location pointing at the wrong one?

</dd></dl>

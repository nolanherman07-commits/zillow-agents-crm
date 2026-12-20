# Zillow Agents CRM

Call-list CRM for agent outreach: Dashboard (50 calls/day goal, today's meetings and follow-ups),
Call List, No Answer, Talked To, Video Call Set, Video Call Met, Closed, Not Interested.

- `index.html` is the whole app.
- The agent contact list is not stored in this repo (it lives in the Zillow Agents CRM artifact).
- `state.json` is a snapshot of call statuses (Nov 27, 2026) for views outside Claude.

Statuses, dates, and notes are saved by the Claude artifact this was built for
(https://claude.ai/artifact/HHveEKM8mjM5FbimxsDa7r). Opened anywhere else, such as GitHub Pages,
the page shows a read-only snapshot of statuses from `state.json` (no notes) and cannot save changes.

Never commit agent emails or phone numbers here: this repo is public so the mock-up images can load in emails.

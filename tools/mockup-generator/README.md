# Mock-up generator

Builds one mock-up home page per agent and screenshots it for the outreach email.

- `gen3.py <batch.json>`: renders each agent in the batch from `base/` (template CSS, JS, fonts, hero image) and saves a 1440x900 screenshot with headless Chrome. Paths at the top of the file point at `/home/claude/...`; set them to wherever this folder is checked out.
- `build_queue.py`: turns pulled profile data into the batch JSON and the send-queue rows (subject, personal detail, website status, flags). It was written for Memphis; change the default towns and file paths for another city.

No agent contact data belongs in this repo. Lists live in Google Sheets and the outreach ledger.

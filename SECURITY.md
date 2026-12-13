# Security

Please report vulnerabilities privately through GitHub's "Report a vulnerability" button under the Security tab, not in a public issue.

## Data model
- Everything is stored in `~/.find-human-skills` (override with `FIND_HUMAN_SKILLS_HOME`), readable only by your user on macOS and Linux.
- The scripts make no network requests and collect no telemetry.
- Your agent does search the web with your city and activity names, and its provider processes your conversation under its own terms.
- `forget --yes` deletes the data, its backup, and the generated dashboard.

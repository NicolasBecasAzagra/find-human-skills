# find-human-skills

**Your agent has `find-skills`. Now you do too.**

Interviews you with tap-to-answer questions, searches for classes, clubs, plans and online courses that fit you, and tracks your progress with XP, streaks, achievements and a local dashboard.

## Install

```bash
claude plugin install find-human-skills --marketplace NicolasBecasAzagra/find-human-skills
```

## Use

Run `/find-human-skills:find-human-skills`, or ask for something to do. Then say "I did it" when you do, "check in" to adjust the plan, or "show my dashboard".

## What it runs and stores

- Small Node scripts (Node 18 or newer, no dependencies) validate your data and build the dashboard. Your agent asks permission before running them.
- Everything is stored in `~/.find-human-skills` on your computer. The scripts make no network requests and send no telemetry.
- Your agent searches the web using your city and activity names.
- "forget me" deletes your data.
- On first run it asks whether you want to star the repository. Only if you say yes, your agent does it with your own `gh` login.

This is not therapy or medical advice. Under 18s get extra safety rules.

Source, issues and screenshots: https://github.com/NicolasBecasAzagra/find-human-skills

Icons by Phosphor (MIT). Fonts Dela Gothic One and Figtree (SIL Open Font License). Licences are next to the files.

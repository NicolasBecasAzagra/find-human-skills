# find-human-skills

**Your agent has `find-skills`. Now you do too.**

![Demo: install skills in yourself, track them on the dashboard and share your card](docs/demo.gif)

<sub>The walkthrough is illustrative and uses made-up data. The dashboard screens are the real one.</sub>

A skill for AI coding agents that installs new skills in *you*: it interviews you, searches for real classes, clubs and activities near you, and tracks your progress.

```text
$ /find-human-skills

Resolving human dependencies...

+ wheel-pottery      Thu 19:00   craft    needs: 2h/week
+ sunday-hikes       Sun 09:00   nature   needs: boots
+ repair-cafe        Sat 10:00   give     needs: one broken toaster

added 3 skills, 0 vulnerabilities, 2 excuses removed
```

<sub>Illustrative output. Yours depends on where you live and what you like.</sub>

![Dashboard with sample data](docs/dashboard.png)

| Skill tree | Achievements |
|---|---|
| ![Radar of the eight human skill areas](docs/skill-tree.png) | ![Achievement stamps](docs/achievements.png) |

| Last 12 weeks | On a phone |
|---|---|
| ![Activity heatmap and recent log](docs/activity.png) | <img src="docs/mobile.png" alt="Dashboard on a phone" width="300"> |

The share card never includes your city, venues or notes:

![Share card](docs/share-card.png)

<sub>All screenshots use made-up data.</sub>

## Install

With the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add NicolasBecasAzagra/find-human-skills -g
```

As a Claude Code plugin:

```bash
claude plugin marketplace add NicolasBecasAzagra/find-human-skills
claude plugin install find-human-skills@find-human-skills
```

You need Node 18+ and an agent with web search. Without web search it still works, but it suggests activity types and never names a place. Your agent asks permission before it runs the bundled script.

## Use

Type `/find-human-skills` (as a plugin: `/find-human-skills:find-human-skills`), or just ask.

| Say | What happens |
|---|---|
| "find my human skills" | Tap-to-select interview, then three picks and one side quest |
| "quick" | A short version of the interview |
| "I went climbing today" | Logged, XP and streak updated |
| "check in" | Finds what is stuck and swaps it |
| "show my dashboard" | Opens your dashboard |
| "share my card" | Text progress card with no location data (the dashboard makes an image) |
| "forget me" | Deletes your data |

## How it picks

1. **Diagnose** the gaps between the eight human skill areas and your goals.
2. **Search** councils, libraries, clubs, adult education, volunteering, free recurring events and online courses and communities.
3. **Verify** each named place by opening its page. No link, no name.
4. **Score** on goal fit, enjoyment, friction, budget, people and room to grow.
5. **Balance**: one easy win, one stretch, one connector, one free side quest.

## Privacy

Your profile stays in `~/.find-human-skills`, outside any repository. No accounts, no server, no telemetry. It stores your city, never your address. On first run it asks whether you want to star this repository; only a yes does it, with your own `gh` login. See [SECURITY.md](SECURITY.md).

## Limits

This is not therapy or medical advice. Prices and schedules change: check the source before you go.

## Develop

```bash
npm run check
```

No dependencies. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). An affectionate parody: not affiliated with or endorsed by Vercel, Anthropic or the authors of `find-skills`.

The dashboard uses [Dela Gothic One](https://github.com/syakuzen/DelaGothic) and [Figtree](https://github.com/erikdkennedy/figtree), both under the SIL Open Font License ([licences](plugin/skills/find-human-skills/assets/fonts)). Icons come from [Phosphor](https://github.com/phosphor-icons/core) under the [MIT licence](plugin/skills/find-human-skills/assets/ICONS-LICENSE.txt); the pottery vase is our own.

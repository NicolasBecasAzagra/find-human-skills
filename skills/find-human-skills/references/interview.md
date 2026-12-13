# Interview

Ask two or three questions per message. Accept vague answers and turn them into values yourself, then show the summary and let the user correct it. Never re-ask something already answered in the conversation.

## Required (this is all `quick` mode asks)

| Field | Ask something like | Values |
|---|---|---|
| `city` | Where do you live? City or neighbourhood is enough | text, or `"online"` |
| `ageBand` | How old are you, roughly? | `under-16`, `16-17`, `18-plus` |
| `hoursPerWeek` | Realistically, how many free hours a week? | number |
| `budgetPerMonth` | What can you spend a month without it hurting? Zero is fine | number, plus `currency` |
| `goals` | If this works, what is different in three months? | 1 to 3 short phrases |

## Deeper (full mode)

| Field | Ask something like | Values |
|---|---|---|
| `enjoys` | What did you love doing at ten? What makes you lose track of time? | phrases |
| `avoids` | What have you tried and hated? | phrases |
| `energy` | After a normal day, how much is left? | `low`, `medium`, `high` |
| `social` | Alone, a small group, or a crowd? | `solo`, `small-group`, `crowd`, `mixed` |
| `comfortZone` | From 1 to 5, how willing are you to walk into a room of strangers? | 1 to 5 |
| `travelMinutes` | How far would you go on a weeknight? | minutes |
| `languages` | Which languages would you take a class in? | list |
| `constraints` | Anything that limits what you can do: physical, schedule, transport? | practical limits, not diagnoses |

## Human skill areas

Ask the user to rate each from 1 (neglected) to 5 (thriving), in one go. Save as `ratings`.

| Area | Means |
|---|---|
| `body` | Movement, strength, sleep, sport |
| `mind` | Learning, reading, focus, calm |
| `craft` | Making and fixing things with your hands |
| `art` | Music, drawing, writing, dance, theatre |
| `people` | Friends, conversation, belonging |
| `nature` | Time outdoors |
| `work` | Skills that move a career or project forward |
| `give` | Volunteering, mentoring, helping neighbours |

## Saving

```bash
node "${CLAUDE_SKILL_DIR}/scripts/human.mjs" profile <<'FHS_JSON'
{"ageBand":"18-plus","city":"Valencia","hoursPerWeek":5,"budgetPerMonth":40,"currency":"EUR","goals":["make friends outside work","move more"],"energy":"medium","social":"small-group","ratings":{"body":2,"people":2,"craft":1,"mind":4,"art":3,"nature":2,"work":4,"give":1}}
FHS_JSON
```

`profile` replaces the whole profile, so send every field you want to keep.

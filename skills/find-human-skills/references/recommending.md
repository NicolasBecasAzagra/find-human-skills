# Recommending

## 1. Diagnose

Before searching, write down (for yourself and, briefly, for the user):

- The **gaps**: low-rated areas that serve a stated goal. A low rating the user does not care about is not a gap.
- The **levers**: things they already enjoy that can carry them into a gap (likes music, needs people: choir).
- The **limits**: hours, money, travel, energy, constraints, age.

One activity that covers two areas beats two activities.

Use the whole profile, not only the goals:

| If the profile says | Then |
|---|---|
| Blocker "Going alone" | Prefer beginner groups that welcome solo newcomers |
| Blocker "I give up after a while" | Short commitments, visible progress, someone expecting them |
| Low energy or "Almost none" | Weekends, or calm activities close to home |
| `freeSlots` | Never propose something outside them |
| `structure` fixed or flexible | Match class versus drop-in |
| `tried` | Do not repeat it unless the format is clearly different |
| Just arrived | Weight people and recurring groups higher |
| `ageBand` under 18 | This overrides every row: only options whose page shows an age policy that admits them, with a parent or guardian as [safety.md](safety.md) requires |

In each explanation, name the two or three answers that led to the pick.

## 2. Search

Search in the local language and in the user's language. Go past the first page of ads and aggregators: the best options rarely buy search placement.

| Channel | Query idea |
|---|---|
| Council and civic centres | `<city> civic centre courses <activity> <year>` |
| Public libraries | `<city> library activities workshops` |
| Municipal sport | `<city> municipal sports classes adults` |
| Clubs and associations | `<city> <activity> club OR association beginners` |
| Adult education | `<city> adult education evening <topic>` |
| Universities | `<city> university extension courses open to public` |
| Volunteering | `<city> volunteering <cause>` |
| Free recurring events | `<city> parkrun OR repair cafe OR community garden OR open mic OR language exchange` |
| Private studios | `<neighbourhood> <activity> beginners class` |

Look for at least one free option before proposing a paid one. Do not scrape sites that forbid automated access.

### Online

Plenty of skills can be learned from home. Search these too, unless `learningMode` is "In person":

| Channel | Query idea |
|---|---|
| Free courses | `<topic> free course beginners` (Khan Academy, freeCodeCamp, university courses free to audit on Coursera or edX) |
| Public library | `<city> library online courses OR e-learning free with card` |
| Live classes | `<topic> live online class beginners <language>` |
| Communities and challenges | `<topic> online community beginners OR 30 day challenge` |
| Video plus practice | `<topic> beginner series` then a way to practise with feedback |

Check the same things as for a place, plus: what is really free (auditing is often free, certificates often are not), whether it has a fixed start date, and whether any person gives feedback. Save it as `kind: "online"` with its `sourceUrl`.

Follow `learningMode`: "Online" means all picks can be online; "A mix" or "Whatever works best" means choose per skill. When a goal is meeting people and the user did not ask for online only, keep the **connector** in person or live. A good pairing is to learn online and practise with people locally.

## 3. Verify

For every specific place, open its page and check:

- It exists and the page is current (this season, not an old archive).
- It accepts this person (age, level, open enrolment).
- Where, when and how much. If a detail is missing, say "not listed", never guess.

If you opened a current page showing it operates, save it as `kind: "place"` (or `"online"`) with `sourceUrl` and `checkedAt` set to today, so the link reaches the dashboard. Unknown openings or times do not demote it: set `schedule` to "not listed, ask first" and make asking the `firstStep`.

Use `kind: "activity"` with no venue when you could not open a page, or the only page is stale (more than a year old with no sign of current activity). Do not stop at one dead end: try another search channel before settling for an unverified pick.

## 4. Score

Score candidates from 0 to 2 on each line and pick the highest, then check the mix.

| Criterion | 2 points means |
|---|---|
| Goal fit | Directly serves a stated goal |
| Enjoyment | Builds on something they like, avoids what they hate |
| Friction | Close, easy to join, no expensive gear |
| Budget and time | Comfortably inside both |
| People | Same faces every week (that is how friendships happen) |
| Growth | Has a visible next level |

## 5. Portfolio

Present exactly three, each with a different job:

1. **Easy win**: almost no friction, can start this week.
2. **Stretch**: slightly outside `comfortZone`, the one that changes something.
3. **Connector**: recurring, same group of people.

Plus one **side quest**: free, under 30 minutes, doable today, no booking.

Never exceed the user's weekly hours when the three are added up.

## 6. Thirty-day plan

| Week | Goal |
|---|---|
| 1 | Do the first step of each, attend one thing |
| 2 | Repeat what felt good |
| 3 | Talk to one person there |
| 4 | Check in: keep, swap or level up |

## Saving

### Icons

Every skill gets an icon on the dashboard. Common activities are matched from the title automatically, so usually send nothing.

1. If the automatic match would miss (an unusual activity or a title with no obvious keyword), run `icons` and set `"icon": "<name>"`.
2. If nothing in the list fits, draw one: `"iconPath"` takes SVG path data (the `d` attribute only) on a 256x256 grid. Draw bold filled shapes, one idea, 16 units of margin, no thin lines.
3. Otherwise the area icon is used, so it never breaks.

Titles are short and generic ("Wheel pottery", not the studio or the city): they appear on the share card.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/human.mjs" add <<'FHS_JSON'
[{"title":"Evening walk, new street","area":"nature","kind":"activity","why":"Zero cost way to get outside after work","firstStep":"Walk 20 minutes and turn somewhere you never turn","weeklyTarget":2,"status":"active","cost":{"period":"free"}}]
FHS_JSON
```

For a `place`, add `venue`, `schedule`, `sourceUrl`, `checkedAt` (today, `YYYY-MM-DD`) and `cost` (`{"amount":30,"period":"month"}`; periods: `free`, `once`, `session`, `month`). Take every one of those values from the page you opened.

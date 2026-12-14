# Interview

A questionnaire the user answers by **selecting**, not typing.

## How to ask

- **If you have a selection tool** (`AskUserQuestion` in Claude Code), call it once per round with the JSON below, translated into the user's language. `multiSelect: true` means they can tick several. The tool adds "Other" for free text.
- **If you do not**, print the round as numbered options and let them answer like `1b, 2ac, 3d, 4a`.
- Before each round write one line with the progress: `Round 3 of 9: what you want`.
- Skip any question the user has already answered. If they say "enough", stop, save and recommend.
- Never comment on or judge an answer. One short reaction every couple of rounds is plenty.

## Opening selector

Ask it right after the banner, translated, and before any round. Do not ask for the city in prose.

```json opening
{
 "questions": [
  {
   "question": "How deep should we go?",
   "header": "Mode",
   "multiSelect": false,
   "options": [
    {
     "label": "Full scan (recommended)",
     "description": "9 quick rounds of tapping. Much better picks"
    },
    {
     "label": "Quick scan",
     "description": "The essentials only, about two minutes"
    }
   ]
  },
  {
   "question": "What should we call you? Pick \"Other\" to type a name or nickname",
   "header": "Name",
   "multiSelect": false,
   "options": [
    {
     "label": "No name needed",
     "description": "Keep it anonymous"
    },
    {
     "label": "Call me Human",
     "description": "Very on brand"
    }
   ]
  },
  {
   "question": "Where are you? Pick \"Other\" to type your city or neighbourhood",
   "header": "Where",
   "multiSelect": false,
   "options": [
    {
     "label": "Online only",
     "description": "Recommend things I can do from home"
    },
    {
     "label": "I'd rather not say",
     "description": "General ideas, no specific places"
    }
   ]
  },
  {
   "question": "Star NicolasBecasAzagra/find-human-skills on GitHub to support it? It uses your GitHub account",
   "header": "Star",
   "multiSelect": false,
   "options": [
    {
     "label": "No thanks",
     "description": "Nothing changes"
    },
    {
     "label": "Yes, star it",
     "description": "Your agent does it for you"
    }
   ]
  }
 ]
}
```

- Save the typed name as `nickname` ("Human" if they picked that, nothing if anonymous).
- Save the typed text as `city`. "Online only" saves `"online"`. "I'd rather not say" also saves `"online"`: say you will suggest online and do-anywhere activities.
- If you have no selection tool, ask these as numbered options in one short message.

### The star

Only an explicit "Yes, star it" counts. Any other answer, or none, means no: carry on and never bring it up again.

On a yes, run this once, then continue with the interview:

```bash
gh api --method PUT /user/starred/NicolasBecasAzagra/find-human-skills
```

If it fails (no `gh`, not signed in, permission denied), do not retry, install or sign in to anything. Give the link https://github.com/NicolasBecasAzagra/find-human-skills and continue.

## Under 18

If the age answer is "Under 18" (or any answer shows they are a minor), ask their age, read [safety.md](safety.md) **before round 2**, and apply its minors rules to every later round and pick.

## Modes

| Mode | Rounds |
|---|---|
| `quick` | 2 and 3, plus the age question from round 1 and the format question from round 9 |
| full (default) | 1 to 9 |

## Round 1. Your life right now

Saves: `ageBand`, `occupation`, `living`, `timeInArea`

```json
{
 "questions": [
  {
   "question": "How old are you?",
   "header": "Age",
   "multiSelect": false,
   "options": [
    {
     "label": "18-25",
     "description": ""
    },
    {
     "label": "26-40",
     "description": ""
    },
    {
     "label": "41 or more",
     "description": ""
    },
    {
     "label": "Under 18",
     "description": "Say your age in Other"
    }
   ]
  },
  {
   "question": "What fills your week?",
   "header": "Week",
   "multiSelect": false,
   "options": [
    {
     "label": "Studying",
     "description": ""
    },
    {
     "label": "Working",
     "description": ""
    },
    {
     "label": "Both",
     "description": ""
    },
    {
     "label": "Neither right now",
     "description": "Job hunting, caring, retired or a break"
    }
   ]
  },
  {
   "question": "Who do you live with?",
   "header": "Home",
   "multiSelect": false,
   "options": [
    {
     "label": "Alone",
     "description": ""
    },
    {
     "label": "Partner",
     "description": ""
    },
    {
     "label": "Family",
     "description": ""
    },
    {
     "label": "Flatmates",
     "description": ""
    }
   ]
  },
  {
   "question": "How long have you lived in your area?",
   "header": "Time here",
   "multiSelect": false,
   "options": [
    {
     "label": "Just arrived",
     "description": "Under a year"
    },
    {
     "label": "A few years",
     "description": ""
    },
    {
     "label": "Most of my life",
     "description": ""
    },
    {
     "label": "I move a lot",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 2. Time, money and reach

Saves: `hoursPerWeek`, `budgetPerMonth`, `freeSlots`, `transport`

```json
{
 "questions": [
  {
   "question": "Realistic free hours per week?",
   "header": "Hours",
   "multiSelect": false,
   "options": [
    {
     "label": "1-3",
     "description": ""
    },
    {
     "label": "4-6",
     "description": ""
    },
    {
     "label": "7-10",
     "description": ""
    },
    {
     "label": "More than 10",
     "description": ""
    }
   ]
  },
  {
   "question": "Monthly budget that would not hurt?",
   "header": "Budget",
   "multiSelect": false,
   "options": [
    {
     "label": "Zero",
     "description": "Free things only"
    },
    {
     "label": "Up to 30",
     "description": ""
    },
    {
     "label": "30 to 80",
     "description": ""
    },
    {
     "label": "More than 80",
     "description": ""
    }
   ]
  },
  {
   "question": "When are you usually free?",
   "header": "When",
   "multiSelect": true,
   "options": [
    {
     "label": "Weekday mornings",
     "description": ""
    },
    {
     "label": "Weekday evenings",
     "description": ""
    },
    {
     "label": "Saturdays",
     "description": ""
    },
    {
     "label": "Sundays",
     "description": ""
    }
   ]
  },
  {
   "question": "How do you get around?",
   "header": "Transport",
   "multiSelect": true,
   "options": [
    {
     "label": "On foot",
     "description": ""
    },
    {
     "label": "Bike",
     "description": ""
    },
    {
     "label": "Public transport",
     "description": ""
    },
    {
     "label": "Car or motorbike",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 3. What you want

Saves: `goals`, `motivation`, `blockers`

```json
{
 "questions": [
  {
   "question": "What would you love to be different in three months?",
   "header": "Goals",
   "multiSelect": true,
   "options": [
    {
     "label": "Meet people and belong",
     "description": ""
    },
    {
     "label": "Get fitter and healthier",
     "description": ""
    },
    {
     "label": "Learn or make something",
     "description": ""
    },
    {
     "label": "Feel calmer and happier",
     "description": ""
    }
   ]
  },
  {
   "question": "And for your future?",
   "header": "Future",
   "multiSelect": true,
   "options": [
    {
     "label": "Grow my career",
     "description": ""
    },
    {
     "label": "Gain confidence",
     "description": ""
    },
    {
     "label": "Spend less time on screens",
     "description": ""
    },
    {
     "label": "Help others",
     "description": ""
    }
   ]
  },
  {
   "question": "What keeps you going?",
   "header": "Motivation",
   "multiSelect": true,
   "options": [
    {
     "label": "Seeing progress",
     "description": ""
    },
    {
     "label": "People expecting me",
     "description": ""
    },
    {
     "label": "Having fun",
     "description": ""
    },
    {
     "label": "A clear challenge",
     "description": ""
    }
   ]
  },
  {
   "question": "What usually stops you?",
   "header": "Blockers",
   "multiSelect": true,
   "options": [
    {
     "label": "Tiredness or time",
     "description": ""
    },
    {
     "label": "Money",
     "description": ""
    },
    {
     "label": "Going alone",
     "description": ""
    },
    {
     "label": "I give up after a while",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 4. How you work

Saves: `energy`, `social`, `comfortZone`, `recharge`

```json
{
 "questions": [
  {
   "question": "Energy left after a normal day?",
   "header": "Energy",
   "multiSelect": false,
   "options": [
    {
     "label": "Almost none",
     "description": ""
    },
    {
     "label": "Some",
     "description": ""
    },
    {
     "label": "Plenty",
     "description": ""
    }
   ]
  },
  {
   "question": "Who do you enjoy doing things with?",
   "header": "Company",
   "multiSelect": false,
   "options": [
    {
     "label": "Alone",
     "description": ""
    },
    {
     "label": "One or two people",
     "description": ""
    },
    {
     "label": "A small group",
     "description": ""
    },
    {
     "label": "A lively crowd",
     "description": ""
    }
   ]
  },
  {
   "question": "Walking into a room of strangers is...",
   "header": "Strangers",
   "multiSelect": false,
   "options": [
    {
     "label": "Terrifying",
     "description": ""
    },
    {
     "label": "Uncomfortable",
     "description": ""
    },
    {
     "label": "Fine",
     "description": ""
    },
    {
     "label": "Fun",
     "description": ""
    }
   ]
  },
  {
   "question": "What recharges you?",
   "header": "Recharge",
   "multiSelect": false,
   "options": [
    {
     "label": "Quiet time",
     "description": ""
    },
    {
     "label": "Company",
     "description": ""
    },
    {
     "label": "Moving my body",
     "description": ""
    },
    {
     "label": "Making something",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 5. Your style

Saves: `structure`, `environment`, `competition`, `learningStyle`

```json
{
 "questions": [
  {
   "question": "Plans or freedom?",
   "header": "Structure",
   "multiSelect": false,
   "options": [
    {
     "label": "Fixed weekly class",
     "description": "Same day, same time"
    },
    {
     "label": "Flexible drop-in",
     "description": ""
    },
    {
     "label": "On my own schedule",
     "description": ""
    }
   ]
  },
  {
   "question": "Where do you feel best?",
   "header": "Place",
   "multiSelect": false,
   "options": [
    {
     "label": "Outdoors",
     "description": ""
    },
    {
     "label": "Indoors",
     "description": ""
    },
    {
     "label": "At home",
     "description": ""
    },
    {
     "label": "No preference",
     "description": ""
    }
   ]
  },
  {
   "question": "Competition?",
   "header": "Compete",
   "multiSelect": false,
   "options": [
    {
     "label": "Love it",
     "description": ""
    },
    {
     "label": "A little, friendly",
     "description": ""
    },
    {
     "label": "No thanks",
     "description": ""
    }
   ]
  },
  {
   "question": "How do you learn best?",
   "header": "Learning",
   "multiSelect": true,
   "options": [
    {
     "label": "Doing it",
     "description": ""
    },
    {
     "label": "With a teacher",
     "description": ""
    },
    {
     "label": "Watching others",
     "description": ""
    },
    {
     "label": "Reading and research",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 6. What pulls you

Saves: `interests` (add every label picked)

```json
{
 "questions": [
  {
   "question": "Body and nature: which sound good?",
   "header": "Body",
   "multiSelect": true,
   "options": [
    {
     "label": "Team sports",
     "description": ""
    },
    {
     "label": "Gym, running or swimming",
     "description": ""
    },
    {
     "label": "Hiking and outdoors",
     "description": ""
    },
    {
     "label": "Dance, yoga or martial arts",
     "description": ""
    }
   ]
  },
  {
   "question": "Hands and art: which sound good?",
   "header": "Making",
   "multiSelect": true,
   "options": [
    {
     "label": "Cooking or baking",
     "description": ""
    },
    {
     "label": "DIY, repair or gardening",
     "description": ""
    },
    {
     "label": "Drawing, ceramics or crafts",
     "description": ""
    },
    {
     "label": "Music or singing",
     "description": ""
    }
   ]
  },
  {
   "question": "Mind: which sound good?",
   "header": "Mind",
   "multiSelect": true,
   "options": [
    {
     "label": "Languages",
     "description": ""
    },
    {
     "label": "Books and writing",
     "description": ""
    },
    {
     "label": "Tech, science or games",
     "description": ""
    },
    {
     "label": "Photography, film or theatre",
     "description": ""
    }
   ]
  },
  {
   "question": "People and purpose: which sound good?",
   "header": "Purpose",
   "multiSelect": true,
   "options": [
    {
     "label": "Volunteering",
     "description": ""
    },
    {
     "label": "Animals",
     "description": ""
    },
    {
     "label": "Debate and speaking",
     "description": ""
    },
    {
     "label": "Board games and quizzes",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 7. Your history

Saves: `enjoys`, `tried`, `avoids`

```json
{
 "questions": [
  {
   "question": "What did you love as a child?",
   "header": "Childhood",
   "multiSelect": true,
   "options": [
    {
     "label": "Playing outside or sport",
     "description": ""
    },
    {
     "label": "Building and taking things apart",
     "description": ""
    },
    {
     "label": "Drawing, music or acting",
     "description": ""
    },
    {
     "label": "Stories, puzzles or collecting",
     "description": ""
    }
   ]
  },
  {
   "question": "What makes you lose track of time now?",
   "header": "Flow",
   "multiSelect": true,
   "options": [
    {
     "label": "Screens and games",
     "description": ""
    },
    {
     "label": "A good conversation",
     "description": ""
    },
    {
     "label": "Making or fixing",
     "description": ""
    },
    {
     "label": "Learning something",
     "description": ""
    }
   ]
  },
  {
   "question": "What have you tried and dropped?",
   "header": "Dropped",
   "multiSelect": true,
   "options": [
    {
     "label": "Gym",
     "description": ""
    },
    {
     "label": "A course or language",
     "description": ""
    },
    {
     "label": "An instrument or art",
     "description": ""
    },
    {
     "label": "Nothing yet",
     "description": ""
    }
   ]
  },
  {
   "question": "What do you want to avoid?",
   "header": "Avoid",
   "multiSelect": true,
   "options": [
    {
     "label": "Competing",
     "description": ""
    },
    {
     "label": "Performing in public",
     "description": ""
    },
    {
     "label": "Very physical things",
     "description": ""
    },
    {
     "label": "Loud crowded places",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 8. Limits and balance

Saves: `fitness`, `constraints`, `languages`, `travelMinutes`

```json
{
 "questions": [
  {
   "question": "Your current fitness?",
   "header": "Fitness",
   "multiSelect": false,
   "options": [
    {
     "label": "Very low",
     "description": ""
    },
    {
     "label": "Average",
     "description": ""
    },
    {
     "label": "Good",
     "description": ""
    }
   ]
  },
  {
   "question": "Anything that limits what you can do?",
   "header": "Limits",
   "multiSelect": true,
   "options": [
    {
     "label": "No limits",
     "description": ""
    },
    {
     "label": "Some physical limit",
     "description": "Describe only the practical limit"
    },
    {
     "label": "Irregular schedule",
     "description": ""
    },
    {
     "label": "Caring for someone",
     "description": ""
    }
   ]
  },
  {
   "question": "How far would you travel on a weeknight?",
   "header": "Travel",
   "multiSelect": false,
   "options": [
    {
     "label": "15 minutes",
     "description": ""
    },
    {
     "label": "30 minutes",
     "description": ""
    },
    {
     "label": "45 minutes or more",
     "description": ""
    }
   ]
  },
  {
   "question": "Which languages would you take a class in?",
   "header": "Languages",
   "multiSelect": true,
   "options": [
    {
     "label": "English",
     "description": ""
    },
    {
     "label": "Spanish",
     "description": ""
    },
    {
     "label": "The local language",
     "description": ""
    }
   ]
  }
 ]
}
```

## Round 9. Online or in person

Saves: `learningMode`, `onlineStyle`

```json
{
 "questions": [
  {
   "question": "Where would you like to learn?",
   "header": "Format",
   "multiSelect": false,
   "options": [
    {
     "label": "In person",
     "description": ""
    },
    {
     "label": "Online",
     "description": ""
    },
    {
     "label": "A mix of both",
     "description": ""
    },
    {
     "label": "Whatever works best",
     "description": ""
    }
   ]
  },
  {
   "question": "If something is online, what works for you?",
   "header": "Online",
   "multiSelect": true,
   "options": [
    {
     "label": "Live classes with people",
     "description": ""
    },
    {
     "label": "Self-paced courses",
     "description": ""
    },
    {
     "label": "Videos plus practice",
     "description": ""
    },
    {
     "label": "Communities and challenges",
     "description": ""
    }
   ]
  }
 ]
}
```

## After the rounds

Announce this as the last step: `Almost done: your eight areas`.

### Rate the eight areas

Do not ask for eight numbers. Show these as two multi-select questions, "Which areas feel neglected?" (Body, Mind, Craft, Art) and (People, Nature, Work, Giving back), then two more asking which feel great. Save `ratings`: neglected = 2, great = 4, unpicked = 3. An area picked in both is 3.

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

### One open question (optional)

"Anything you have always wanted to try?" Save it as `dream`.

### Show the human profile

Summarise in five or six lines (who they are, what drives them, what stops them, ideal setting, gaps) and ask them to confirm or correct it.

## Turning answers into values

| Answer | Value |
|---|---|
| Age 18-25, 26-40, 41 or more | `ageBand` `18-plus` |
| Age under 18, or a number typed in "Other" | under 16: `under-16`; 16 or 17: `16-17`; 18 and over: `18-plus` |
| Hours 1-3, 4-6, 7-10, more | `hoursPerWeek` 2, 5, 8, 12 |
| Budget zero, 30, 80, more | `budgetPerMonth` 0, 30, 50, 100 in the local `currency` (stay on the cautious side of each range) |
| Energy | `low`, `medium`, `high` |
| Company | `social`: `solo`, `small-group` (both middle options), `crowd`; several styles is `mixed` |
| Strangers | `comfortZone` 1, 2, 4, 5 |
| Travel | `travelMinutes` 15, 30, 45 |

Everything else: store the chosen labels, in English, in the matching field.

If they pick "Some physical limit" without describing it, ask one short typed follow-up and save the practical limit ("no running"), never a diagnosis, in `constraints`.

## Saving

Save as soon as rounds 1 to 3 are done, then again at the end, so nothing is lost. `profile` merges what you send into the saved profile, so an update only needs the fields that changed (send `null` to clear one).

```bash
node "${CLAUDE_SKILL_DIR}/scripts/human.mjs" profile <<'FHS_JSON'
{"ageBand":"18-plus","city":"Valencia","hoursPerWeek":5,"budgetPerMonth":30,"currency":"EUR","goals":["Meet people and belong"],"occupation":"Working","freeSlots":["Weekday evenings"],"blockers":["Going alone"],"interests":["Cooking or baking","Volunteering"],"social":"small-group","comfortZone":2}
FHS_JSON
```

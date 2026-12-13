// Pure functions that derive progress from the raw logs. Nothing computed here is stored.

import { AREA_ICONS, ICONS, UI_ICONS, iconPath } from './icons.mjs';
import { achievements } from './achievements.mjs';
import { AREAS } from './validate.mjs';

const DAY = 86_400_000;
export const XP_PER_SESSION = 10;
export const MAX_TIME_BONUS = 12;

const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (value) => value.toISOString().slice(0, 10);
export const addDays = (iso, days) => toIso(new Date(toDate(iso).getTime() + days * DAY));

export function weekStart(iso) {
  const weekday = (toDate(iso).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(iso, -weekday);
}

// Showing up counts most; the capped time bonus keeps marathon sessions from dominating.
export function sessionXp(log) {
  return XP_PER_SESSION + Math.min(MAX_TIME_BONUS, Math.floor((log.minutes ?? 0) / 10));
}

// Level n starts at 50 * (n - 1)^2 XP.
export function levelFor(xp) {
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const floor = 50 * (level - 1) ** 2;
  return { level, xpIntoLevel: xp - floor, xpForNextLevel: 50 * level ** 2 - floor };
}

// Consecutive weeks with at least one session. The current week does not break it until it ends.
export function streakWeeks(logs, today) {
  const weeks = new Set(logs.map((log) => weekStart(log.date)));
  let cursor = weekStart(today);
  if (!weeks.has(cursor)) cursor = addDays(cursor, -7);
  let streak = 0;
  while (weeks.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -7);
  }
  return streak;
}

// Longest run ever, so an earned streak badge is never taken away.
export function bestStreak(logs) {
  const weeks = [...new Set(logs.map((log) => weekStart(log.date)))].sort();
  let best = 0;
  let run = 0;
  weeks.forEach((week, index) => {
    run = index && addDays(weeks[index - 1], 7) === week ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

const sum = (items, pick) => items.reduce((total, item) => total + pick(item), 0);

export function formatCost(cost, currency = '') {
  if (!cost) return undefined;
  if (cost.period === 'free') return 'Free';
  const money = [cost.amount, currency].filter((part) => part !== '').join(' ');
  return cost.period === 'once' ? `${money} once` : `${money} / ${cost.period}`;
}

export function summarize(data, today) {
  const { profile, skills, logs } = data;
  const thisWeek = weekStart(today);
  const byId = new Map(skills.map((skill) => [skill.id, skill]));
  const xp = sum(logs, sessionXp);

  const skillRows = skills.map((skill) => {
    const own = logs.filter((log) => log.skillId === skill.id);
    return {
      ...skill,
      iconPath: iconPath(skill),
      cost: formatCost(skill.cost, profile?.currency),
      sessionsThisWeek: own.filter((log) => log.date >= thisWeek).length,
      sessionsTotal: own.length,
      xp: sum(own, sessionXp),
      lastLog: own.map((log) => log.date).sort().at(-1),
    };
  });

  const areas = Object.entries(AREAS).map(([id, label]) => ({
    id,
    label,
    iconPath: ICONS[AREA_ICONS[id]],
    rating: profile?.ratings?.[id] ?? 0,
    xp: sum(skillRows.filter((skill) => skill.area === id), (skill) => skill.xp),
  }));

  const weeks = Array.from({ length: 12 }, (_, index) => {
    const start = addDays(thisWeek, (index - 11) * 7);
    const own = logs.filter((log) => weekStart(log.date) === start);
    return { start, sessions: own.length, minutes: sum(own, (log) => log.minutes ?? 0) };
  });

  // Twelve whole weeks of days, for the activity heatmap. Future days are left out.
  const days = Array.from({ length: 84 }, (_, index) => addDays(thisWeek, index - 77))
    .filter((date) => date <= today)
    .map((date) => ({ date, sessions: logs.filter((log) => log.date === date).length }));

  const recent = [...logs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)
    .map((log) => ({
      date: log.date,
      title: byId.get(log.skillId)?.title ?? log.skillId,
      area: byId.get(log.skillId)?.area,
      iconPath: iconPath(byId.get(log.skillId) ?? {}),
      minutes: log.minutes,
      mood: log.mood,
      note: log.note,
    }));

  return {
    today,
    icons: UI_ICONS,
    achievements: achievements(data, { streak: bestStreak(logs), level: levelFor(xp).level, weekOf: weekStart }),
    nickname: profile?.nickname,
    profile: profile && {
      goals: profile.goals,
      hoursPerWeek: profile.hoursPerWeek,
      budgetPerMonth: profile.budgetPerMonth,
      currency: profile.currency,
    },
    totals: {
      xp,
      ...levelFor(xp),
      sessions: logs.length,
      minutes: sum(logs, (log) => log.minutes ?? 0),
      streakWeeks: streakWeeks(logs, today),
      activeSkills: skills.filter((skill) => skill.status === 'active').length,
    },
    areas,
    skills: skillRows,
    weeks,
    days,
    recent,
  };
}

// Signals the agent uses to adapt the plan during a check-in.
export function review(data, today) {
  const since = addDays(today, -13);
  return data.skills
    .filter((skill) => ['active', 'suggested', 'paused'].includes(skill.status))
    .map((skill) => {
      const own = data.logs.filter((log) => log.skillId === skill.id);
      const recent = own.filter((log) => log.date >= since);
      const moods = recent.filter((log) => log.mood).map((log) => log.mood);
      const averageMood = moods.length ? sum(moods, (mood) => mood) / moods.length : null;
      const age = (toDate(today) - toDate(skill.addedAt)) / DAY;
      const target = skill.weeklyTarget * 2; // the window is two weeks

      let signal = 'on-track';
      if (skill.status === 'suggested' && age >= 7) signal = 'never-started';
      else if (skill.status === 'suggested') signal = 'new';
      else if (skill.status === 'paused') signal = 'paused';
      else if (!recent.length && age >= 14) signal = 'stalled';
      else if (averageMood !== null && averageMood < 2.5) signal = 'not-enjoying';
      else if (recent.length >= target * 2) signal = 'ready-for-more';
      else if (recent.length < target && age >= 14) signal = 'below-target';

      return { id: skill.id, title: skill.title, status: skill.status, sessionsLast14Days: recent.length, averageMood, signal };
    });
}

// Shareable text. Deliberately omits city, area, venues, schedules and notes.
export function card(data, today) {
  const { totals, skills, areas } = summarize(data, today);
  const installed = skills.filter((skill) => ['active', 'done'].includes(skill.status));
  const bar = (value, max) => {
    const filled = max ? Math.round((value / max) * 10) : 0;
    return '#'.repeat(filled).padEnd(10, '.');
  };
  const top = Math.max(0, ...areas.map((area) => area.xp));
  return [
    '$ find-human-skills --status',
    ...(data.profile?.nickname ? [`${data.profile.nickname}'s human skills`] : []),
    `LEVEL ${totals.level}  |  ${totals.xp} XP  |  ${totals.streakWeeks} week streak`,
    '',
    ...installed.map((skill) => `+ ${skill.id}@${skill.sessionsTotal}-sessions`),
    ...(installed.length ? [''] : []),
    ...areas.filter((area) => area.xp).map((area) => `${area.label.padEnd(12)} ${bar(area.xp, top)}`),
    '',
    `added ${installed.length} skill${installed.length === 1 ? '' : 's'}, 0 vulnerabilities`,
  ].join('\n');
}

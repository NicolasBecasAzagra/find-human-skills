// Endless achievement tracks. Each one has a few hand-picked thresholds and then keeps going forever.

import { ICONS } from './icons.mjs';

const RANKS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];

export const rankName = (tier) =>
  tier === 0 ? 'Locked' : tier <= RANKS.length ? RANKS[tier - 1] : `Diamond +${tier - RANKS.length}`;

const TRACKS = [
  { id: 'sessions', title: 'Showing up', icon: 'footprints', unit: 'sessions', steps: [1, 5, 10, 25, 50, 100], then: 50 },
  { id: 'streak', title: 'On a roll', icon: 'fire', unit: 'weeks in a row', steps: [2, 4, 8, 12, 26, 52], then: 26 },
  { id: 'hours', title: 'Time well spent', icon: 'clock', unit: 'hours', steps: [1, 5, 10, 25, 50, 100], then: 50 },
  { id: 'explorer', title: 'Explorer', icon: 'compass', unit: 'different skills', steps: [2, 3, 5, 8, 12], then: 4 },
  { id: 'rounder', title: 'All-rounder', icon: 'sparkle', unit: 'area stars', steps: [2, 3, 5, 8, 12, 16], then: 8 },
  { id: 'specialist', title: 'Specialist', icon: 'medal', unit: 'sessions of one skill', steps: [5, 10, 25, 50, 100], then: 50 },
  { id: 'targets', title: 'Target hit', icon: 'target', unit: 'weekly targets', steps: [1, 5, 10, 25, 50], then: 25 },
  { id: 'weekends', title: 'Weekend warrior', icon: 'lightning', unit: 'weekend sessions', steps: [2, 5, 10, 25, 50], then: 25 },
  { id: 'stories', title: 'Storyteller', icon: 'star', unit: 'notes written', steps: [1, 5, 10, 25, 50], then: 25 },
  { id: 'level', title: 'Level up', icon: 'trophy', unit: 'level', steps: [2, 3, 5, 10, 15, 20], then: 5 },
];

export function threshold({ steps, then }, index) {
  return index < steps.length ? steps[index] : steps.at(-1) + then * (index - steps.length + 1);
}

const countBy = (items, groupOf) => {
  const counts = new Map();
  for (const item of items) counts.set(groupOf(item), (counts.get(groupOf(item)) ?? 0) + 1);
  return counts;
};

const isWeekend = (iso) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());

function metrics({ skills, logs }, { streak, level, weekOf }) {
  const byId = new Map(skills.map((skill) => [skill.id, skill]));
  const perSkill = countBy(logs, (log) => log.skillId);
  const perArea = countBy(logs.filter((log) => byId.has(log.skillId)), (log) => byId.get(log.skillId).area);
  const perWeek = countBy(logs, (log) => `${weekOf(log.date)} ${log.skillId}`);
  let targets = 0;
  for (const [group, count] of perWeek) {
    const skill = byId.get(group.split(' ')[1]);
    if (skill && count >= skill.weeklyTarget) targets += 1;
  }
  return {
    sessions: logs.length,
    streak,
    hours: Math.floor(logs.reduce((total, log) => total + (log.minutes ?? 0), 0) / 60),
    explorer: perSkill.size,
    // One star for touching an area and another for every five more sessions in it.
    rounder: [...perArea.values()].reduce((total, count) => total + Math.ceil(count / 5), 0),
    specialist: Math.max(0, ...perSkill.values()),
    targets,
    weekends: logs.filter((log) => isWeekend(log.date)).length,
    stories: logs.filter((log) => log.note).length,
    level,
  };
}

export function achievements(data, context) {
  const values = metrics(data, context);
  return TRACKS.map((track) => {
    const value = values[track.id];
    let tier = 0;
    while (value >= threshold(track, tier)) tier += 1;
    const previous = tier ? threshold(track, tier - 1) : 0;
    const next = threshold(track, tier);
    return {
      id: track.id,
      title: track.title,
      unit: track.unit,
      iconPath: ICONS[track.icon],
      value,
      tier,
      rank: rankName(tier),
      previous,
      next,
      progress: Math.max(0, Math.min(1, (value - previous) / (next - previous))),
    };
  });
}

// What a new log just unlocked, so the agent can celebrate it.
export function unlocked(before, after) {
  const tiers = new Map(before.map((entry) => [entry.id, entry.tier]));
  return after
    .filter((entry) => entry.tier > tiers.get(entry.id))
    .map(({ title, rank, value, unit, next }) => ({ title, rank, value, unit, next }));
}

export const closest = (list) => [...list].sort((a, b) => b.progress - a.progress)[0];

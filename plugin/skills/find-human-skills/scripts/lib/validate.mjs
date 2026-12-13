// Input validation. Every write goes through here, so the rules hold even if the agent forgets them.

import { ICONS } from './icons.mjs';

export const AREAS = {
  body: 'Body',
  mind: 'Mind',
  craft: 'Craft',
  art: 'Art',
  people: 'People',
  nature: 'Nature',
  work: 'Work',
  give: 'Giving back',
};

export const STATUSES = ['suggested', 'active', 'paused', 'done', 'dropped'];
export const KINDS = ['place', 'online', 'activity'];
export const AGE_BANDS = ['under-16', '16-17', '18-plus'];
export const COST_PERIODS = ['free', 'once', 'session', 'month'];
export const MAX_SOURCE_AGE_DAYS = 30;

export class ValidationError extends Error {}

const fail = (message) => {
  throw new ValidationError(message);
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function object(value, name) {
  if (!isObject(value)) fail(`${name} must be a JSON object`);
  return value;
}

function onlyFields(value, allowed, name) {
  const unknown = Object.keys(value).filter((field) => !allowed.includes(field));
  if (unknown.length) {
    fail(`${name} has unknown field(s): ${unknown.join(', ')}. Allowed: ${allowed.join(', ')}`);
  }
}

function text(value, name, { max = 200, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) fail(`${name} is required`);
    return undefined;
  }
  if (typeof value !== 'string') fail(`${name} must be a string`);
  // Strip control characters so stored text cannot inject terminal escape sequences.
  const clean = value.replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ').trim();
  if (!clean) {
    if (required) fail(`${name} is required`);
    return undefined;
  }
  if (clean.length > max) fail(`${name} is too long (max ${max} characters)`);
  return clean;
}

function number(value, name, { min, max, required = false, integer = false }) {
  if (value === undefined || value === null) {
    if (required) fail(`${name} is required`);
    return undefined;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(`${name} must be a number`);
  if (integer && !Number.isInteger(value)) fail(`${name} must be a whole number`);
  if (value < min || value > max) fail(`${name} must be between ${min} and ${max}`);
  return value;
}

function oneOf(value, name, options, { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) fail(`${name} is required (one of: ${options.join(', ')})`);
    return undefined;
  }
  if (!options.includes(value)) fail(`${name} must be one of: ${options.join(', ')}`);
  return value;
}

function list(value, name, { maxItems = 12, required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) fail(`${name} is required`);
    return undefined;
  }
  if (!Array.isArray(value)) fail(`${name} must be an array of strings`);
  if (value.length > maxItems) fail(`${name} accepts at most ${maxItems} items`);
  const items = value.map((item, i) => text(item, `${name}[${i}]`)).filter(Boolean);
  if (required && !items.length) fail(`${name} needs at least one item`);
  return items;
}

export function date(value, name, { today, required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) fail(`${name} is required (YYYY-MM-DD)`);
    return undefined;
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fail(`${name} must be YYYY-MM-DD`);
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    fail(`${name} is not a real date`);
  }
  if (today && value > today) fail(`${name} cannot be in the future`);
  return value;
}

export function webUrl(value, name) {
  const raw = text(value, name, { max: 500, required: true });
  let url;
  try {
    url = new URL(raw);
  } catch {
    fail(`${name} must be a full URL`);
  }
  if (!['http:', 'https:'].includes(url.protocol)) fail(`${name} must use http or https`);
  return url.href;
}

const dropUndefined = (value) =>
  Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));

const PROFILE_FIELDS = [
  'nickname',
  'ageBand',
  'city',
  'area',
  'languages',
  'hoursPerWeek',
  'budgetPerMonth',
  'currency',
  'travelMinutes',
  'energy',
  'social',
  'comfortZone',
  'goals',
  'enjoys',
  'avoids',
  'constraints',
  'ratings',
  'dream',
  'learningMode',
  'onlineStyle',
  'occupation',
  'living',
  'timeInArea',
  'recharge',
  'structure',
  'environment',
  'competition',
  'fitness',
  'freeSlots',
  'transport',
  'motivation',
  'blockers',
  'learningStyle',
  'interests',
  'tried',
];

export function profile(input) {
  object(input, 'profile');
  onlyFields(input, PROFILE_FIELDS, 'profile');

  let ratings;
  if (input.ratings !== undefined) {
    object(input.ratings, 'ratings');
    onlyFields(input.ratings, Object.keys(AREAS), 'ratings');
    ratings = Object.fromEntries(
      Object.entries(input.ratings).map(([area, value]) => [
        area,
        number(value, `ratings.${area}`, { min: 1, max: 5, integer: true, required: true }),
      ]),
    );
  }

  return dropUndefined({
    nickname: text(input.nickname, 'nickname', { max: 40 }),
    ageBand: oneOf(input.ageBand, 'ageBand', AGE_BANDS, { required: true }),
    city: text(input.city, 'city', { max: 80, required: true }),
    area: text(input.area, 'area', { max: 80 }),
    languages: list(input.languages, 'languages'),
    hoursPerWeek: number(input.hoursPerWeek, 'hoursPerWeek', { min: 0.5, max: 80, required: true }),
    budgetPerMonth: number(input.budgetPerMonth, 'budgetPerMonth', {
      min: 0,
      max: 1_000_000,
      required: true,
    }),
    currency: text(input.currency, 'currency', { max: 8 }),
    travelMinutes: number(input.travelMinutes, 'travelMinutes', { min: 0, max: 600 }),
    energy: oneOf(input.energy, 'energy', ['low', 'medium', 'high']),
    social: oneOf(input.social, 'social', ['solo', 'small-group', 'crowd', 'mixed']),
    comfortZone: number(input.comfortZone, 'comfortZone', { min: 1, max: 5, integer: true }),
    goals: list(input.goals, 'goals', { required: true }),
    enjoys: list(input.enjoys, 'enjoys'),
    avoids: list(input.avoids, 'avoids'),
    constraints: list(input.constraints, 'constraints'),
    ratings,
    dream: text(input.dream, 'dream', { max: 300 }),
    learningMode: text(input.learningMode, 'learningMode', { max: 80 }),
    onlineStyle: list(input.onlineStyle, 'onlineStyle'),
    occupation: text(input.occupation, 'occupation', { max: 80 }),
    living: text(input.living, 'living', { max: 80 }),
    timeInArea: text(input.timeInArea, 'timeInArea', { max: 80 }),
    recharge: text(input.recharge, 'recharge', { max: 80 }),
    structure: text(input.structure, 'structure', { max: 80 }),
    environment: text(input.environment, 'environment', { max: 80 }),
    competition: text(input.competition, 'competition', { max: 80 }),
    fitness: text(input.fitness, 'fitness', { max: 80 }),
    freeSlots: list(input.freeSlots, 'freeSlots', { maxItems: 12 }),
    transport: list(input.transport, 'transport', { maxItems: 12 }),
    motivation: list(input.motivation, 'motivation', { maxItems: 12 }),
    blockers: list(input.blockers, 'blockers', { maxItems: 12 }),
    learningStyle: list(input.learningStyle, 'learningStyle', { maxItems: 12 }),
    interests: list(input.interests, 'interests', { maxItems: 32 }),
    tried: list(input.tried, 'tried', { maxItems: 12 }),
  });
}

const SKILL_FIELDS = [
  'title',
  'area',
  'kind',
  'why',
  'firstStep',
  'schedule',
  'cost',
  'venue',
  'sourceUrl',
  'checkedAt',
  'weeklyTarget',
  'status',
  'icon',
  'iconPath',
];

// Custom icons are path data only: numbers and drawing commands, so no markup can sneak in.
function pathData(value) {
  const path = text(value, 'iconPath', { max: 3000 });
  if (path && !/^[Mm][MmLlHhVvCcSsQqTtAaZz0-9 .,-]*$/.test(path)) {
    fail('iconPath must be SVG path data only (the "d" attribute), drawn on a 256x256 grid');
  }
  return path;
}

function cost(input) {
  if (input === undefined || input === null) return undefined;
  object(input, 'cost');
  onlyFields(input, ['amount', 'period'], 'cost');
  const period = oneOf(input.period, 'cost.period', COST_PERIODS, { required: true });
  if (period === 'free') return { amount: 0, period };
  const amount = number(input.amount, 'cost.amount', { min: 0, max: 1_000_000, required: true });
  return { amount, period };
}

const daysBetween = (from, to) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

// Titles end up on the share card, so they must not reveal where the user goes.
const fold = (value) =>
  ` ${value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

const GENERIC_PLACE_WORDS = new Set(['city', 'ciudad', 'gran', 'grand', 'north', 'south', 'east', 'west', 'port', 'puerto', 'santa', 'saint', 'villa']);

function keepLocationOutOfTitle(title, places) {
  const haystack = fold(title);
  // "Valencia, Spain" must also block "Valencia", so check each word of the city as well.
  const terms = places.flatMap(({ name, words }) => {
    if (!name || name === 'online') return [];
    return words ? [name, ...fold(name).split(' ').filter((word) => word.length >= 4 && !GENERIC_PLACE_WORDS.has(word))] : [name];
  });
  const leaked = terms.find((term) => fold(term).trim() && haystack.includes(fold(term)));
  if (leaked) fail(`title must not contain "${leaked}" because titles appear on the share card; name the activity without that word`);
}

export function skill(input, { today, places = [] }) {
  object(input, 'skill');
  onlyFields(input, SKILL_FIELDS, 'skill');

  const kind = oneOf(input.kind, 'kind', KINDS, { required: true });
  const result = {
    title: text(input.title, 'title', { max: 80, required: true }),
    area: oneOf(input.area, 'area', Object.keys(AREAS), { required: true }),
    kind,
    why: text(input.why, 'why', { max: 300, required: true }),
    firstStep: text(input.firstStep, 'firstStep', { max: 300, required: true }),
    schedule: text(input.schedule, 'schedule', { max: 120 }),
    cost: cost(input.cost),
    weeklyTarget: number(input.weeklyTarget, 'weeklyTarget', { min: 1, max: 7, integer: true }) ?? 1,
    status: oneOf(input.status, 'status', STATUSES) ?? 'suggested',
    icon: oneOf(input.icon, 'icon', Object.keys(ICONS)),
    iconPath: pathData(input.iconPath),
  };

  if (kind === 'activity') {
    // Self-directed activities name no business, so they cannot smuggle in an unverified one.
    for (const field of ['venue', 'sourceUrl', 'checkedAt']) {
      if (input[field] !== undefined) {
        fail(`${field} is not allowed for kind "activity"; use kind "place" or "online"`);
      }
    }
  } else {
    if (kind === 'place') result.venue = text(input.venue, 'venue', { max: 120, required: true });
    else result.venue = text(input.venue, 'venue', { max: 120 });
    result.sourceUrl = webUrl(input.sourceUrl, `sourceUrl (required for kind "${kind}")`);
    result.checkedAt = date(input.checkedAt, 'checkedAt', { today, required: true });
    if (daysBetween(result.checkedAt, today) > MAX_SOURCE_AGE_DAYS) {
      fail(`checkedAt is older than ${MAX_SOURCE_AGE_DAYS} days; open the source again first`);
    }
  }

  keepLocationOutOfTitle(result.title, [
    ...places.map((name) => ({ name, words: true })),
    { name: result.venue, words: false },
  ]);
  return dropUndefined(result);
}

export function logEntry(input, { today }) {
  object(input, 'log');
  onlyFields(input, ['skillId', 'date', 'minutes', 'mood', 'note'], 'log');
  return dropUndefined({
    skillId: text(input.skillId, 'skillId', { max: 80, required: true }),
    date: date(input.date, 'date', { today }) ?? today,
    minutes: number(input.minutes, 'minutes', { min: 1, max: 1440, integer: true }),
    mood: number(input.mood, 'mood', { min: 1, max: 5, integer: true }),
    note: text(input.note, 'note', { max: 500 }),
  });
}

export function statusChange(input) {
  object(input, 'status change');
  onlyFields(input, ['skillId', 'status', 'reason'], 'status change');
  return dropUndefined({
    skillId: text(input.skillId, 'skillId', { max: 80, required: true }),
    status: oneOf(input.status, 'status', STATUSES, { required: true }),
    reason: text(input.reason, 'reason', { max: 300 }),
  });
}

#!/usr/bin/env node
// Command line used by the agent. Writes take JSON on stdin so user text never reaches the shell.

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ICONS } from './lib/icons.mjs';
import { closest, unlocked } from './lib/achievements.mjs';
import { renderDashboard } from './lib/render.mjs';
import { card, review, summarize } from './lib/stats.mjs';
import { dataDir, ensureDir, forget, load, save, withLock, writePrivate } from './lib/store.mjs';
import * as validate from './lib/validate.mjs';

const USAGE = `Usage: node human.mjs <command>

  status                 Profile, skills and totals as JSON
  icons                  Names of the built-in icons
  profile                Save the interview answers (JSON on stdin)
  add                    Add one skill or an array of skills (JSON on stdin)
  log                    Record a session (JSON on stdin)
  set-status             Change a skill's status (JSON on stdin)
  review                 Signals for a check-in
  dashboard [--no-open]  Build the HTML dashboard and open it
  card                   Shareable progress card without location data
  forget --yes           Delete all stored data`;

export function localToday(now = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function slug(title, taken) {
  const base =
    title
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40)
      .replace(/^-+|-+$/g, '') || 'skill';
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

function readJson(input) {
  const raw = input();
  if (!raw.trim()) throw new validate.ValidationError('expected JSON on stdin');
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new validate.ValidationError(`stdin is not valid JSON: ${error.message}`);
  }
}

function findSkill(data, id) {
  const skill = data.skills.find((entry) => entry.id === id);
  if (!skill) {
    const known = data.skills.map((entry) => entry.id).join(', ') || 'none yet';
    throw new validate.ValidationError(`no skill with id "${id}". Known ids: ${known}`);
  }
  return skill;
}

function openFile(file) {
  const [command, args] =
    process.platform === 'darwin'
      ? ['open', [file]]
      : process.platform === 'win32'
        ? ['explorer.exe', [file]]
        : ['xdg-open', [file]];
  const child = spawn(command, args, { stdio: 'ignore', detached: true });
  child.on('error', () => {}); // The path is printed, so a missing opener is not fatal.
  child.unref();
}

const json = (value) => JSON.stringify(value, null, 2);

const WRITES = new Set(['profile', 'add', 'log', 'set-status', 'forget']);

export function run(argv, { env = process.env, input = () => readFileSync(0, 'utf8'), today = localToday(), open = openFile } = {}) {
  const [command, ...flags] = argv;
  const dir = dataDir(env);

  // Read stdin before locking so a slow producer does not hold the lock.
  const body = ['profile', 'add', 'log', 'set-status'].includes(command) ? input() : '';
  const act = () => dispatch(command, flags, dir, { input: () => body, today, open });
  return WRITES.has(command) ? withLock(dir, act) : act();
}

function dispatch(command, flags, dir, { input, today, open }) {
  switch (command) {
    case 'status': {
      const data = load(dir);
      const { totals, skills } = summarize(data, today);
      return json({ today, hasProfile: Boolean(data.profile), profile: data.profile, totals, skills });
    }

    case 'profile': {
      const data = load(dir);
      const update = validate.object(readJson(input), 'profile');
      // Merge, so changing one answer never wipes the others. Send null to clear a field.
      const ratings = update.ratings && { ...data.profile?.ratings, ...update.ratings };
      data.profile = validate.profile({ ...data.profile, ...update, ...(ratings && { ratings }) });
      save(dir, data);
      return json({ saved: data.profile });
    }

    case 'add': {
      const data = load(dir);
      if (!data.profile) throw new validate.ValidationError('save a profile first');
      const body = readJson(input);
      const taken = new Set(data.skills.map((skill) => skill.id));
      // Validate every item before saving so a bad one leaves nothing half-written.
      const added = [body].flat().map((item) => {
        const skill = validate.skill(item, { today, places: [data.profile.city, data.profile.area] });
        const id = slug(skill.title, taken);
        taken.add(id);
        return { id, ...skill, addedAt: today };
      });
      data.skills.push(...added);
      save(dir, data);
      return json({ added });
    }

    case 'log': {
      const data = load(dir);
      const entry = validate.logEntry(readJson(input), { today });
      const skill = findSkill(data, entry.skillId);
      const before = summarize(data, today).achievements;
      data.logs.push(entry);
      // Doing it once is what turns a suggestion into a real habit.
      if (skill.status !== 'active') {
        skill.status = 'active';
        delete skill.statusReason;
      }
      save(dir, data);
      const { totals, achievements } = summarize(data, today);
      const next = closest(achievements);
      return json({
        logged: entry,
        totals,
        unlocked: unlocked(before, achievements),
        almostThere: { title: next.title, value: next.value, next: next.next, unit: next.unit },
      });
    }

    case 'set-status': {
      const data = load(dir);
      const change = validate.statusChange(readJson(input));
      const skill = findSkill(data, change.skillId);
      skill.status = change.status;
      if (change.reason) skill.statusReason = change.reason;
      else delete skill.statusReason;
      save(dir, data);
      return json({ updated: skill });
    }

    case 'icons':
      return Object.keys(ICONS).join(' ');

    case 'review':
      return json({ today, skills: review(load(dir), today) });

    case 'dashboard': {
      const data = load(dir);
      const file = join(dir, 'dashboard.html');
      ensureDir(dir);
      writePrivate(file, renderDashboard(summarize(data, today)));
      if (!flags.includes('--no-open')) open(file);
      return `Dashboard: ${pathToFileURL(file).href}`;
    }

    case 'card':
      return card(load(dir), today);

    case 'forget': {
      if (!flags.includes('--yes')) {
        throw new validate.ValidationError(`this deletes your data in ${dir}. Run again with --yes`);
      }
      const removed = forget(dir);
      return removed.length ? `Deleted:\n${removed.join('\n')}` : 'Nothing to delete.';
    }

    case undefined:
    case 'help':
    case '--help':
      return USAGE;

    default:
      throw new validate.ValidationError(`unknown command "${command}"\n\n${USAGE}`);
  }
}

if (import.meta.main ?? process.argv[1]?.endsWith('human.mjs')) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

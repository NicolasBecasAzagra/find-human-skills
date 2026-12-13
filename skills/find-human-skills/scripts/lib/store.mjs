// Local, single-file persistence. Nothing here talks to the network.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const SCHEMA_VERSION = 1;

export function dataDir(env = process.env) {
  return env.FIND_HUMAN_SKILLS_HOME || join(homedir(), '.find-human-skills');
}

export const emptyData = () => ({ version: SCHEMA_VERSION, profile: null, skills: [], logs: [] });

export function load(dir) {
  const file = join(dir, 'data.json');
  if (!existsSync(file)) return emptyData();
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new Error(`${file} is not valid JSON. A previous copy may be at ${file}.bak`);
  }
  if (data?.version !== SCHEMA_VERSION) {
    throw new Error(`${file} has unsupported version ${data?.version}; update the skill`);
  }
  return data;
}

export function writePrivate(file, contents) {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, contents, { mode: 0o600 });
  renameSync(temp, file);
}

export function ensureDir(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
}

export function save(dir, data) {
  ensureDir(dir);
  const file = join(dir, 'data.json');
  if (existsSync(file)) {
    copyFileSync(file, `${file}.bak`);
    chmodSync(`${file}.bak`, 0o600);
  }
  writePrivate(file, `${JSON.stringify(data, null, 2)}\n`);
}

const LOCK_STALE_MS = 10_000;
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// Agents can run commands in parallel; without this, one read-modify-write would overwrite another.
export function withLock(dir, work) {
  ensureDir(dir);
  const lock = join(dir, '.lock');
  for (let attempt = 0; ; attempt += 1) {
    try {
      writeFileSync(lock, String(process.pid), { flag: 'wx', mode: 0o600 });
      break;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (attempt >= 100) throw new Error(`data is locked; delete ${lock} if no other command is running`);
      const age = Date.now() - (statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());
      if (age > LOCK_STALE_MS) rmSync(lock, { force: true });
      else pause(50);
    }
  }
  try {
    return work();
  } finally {
    rmSync(lock, { force: true });
  }
}

// Removes only the files this tool creates, never the whole directory tree.
export function forget(dir) {
  const owned = ['data.json', 'data.json.bak', 'dashboard.html', 'card.txt'];
  const removed = [];
  for (const name of owned) {
    const file = join(dir, name);
    if (existsSync(file)) {
      rmSync(file);
      removed.push(file);
    }
  }
  return removed;
}

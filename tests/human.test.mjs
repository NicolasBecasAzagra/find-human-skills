import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { rankName, threshold } from '../plugin/skills/find-human-skills/scripts/lib/achievements.mjs';
import { run, slug } from '../plugin/skills/find-human-skills/scripts/human.mjs';
import { AREA_ICONS, ICONS, UI_ICONS, iconName } from '../plugin/skills/find-human-skills/scripts/lib/icons.mjs';
import { renderDashboard } from '../plugin/skills/find-human-skills/scripts/lib/render.mjs';
import { bestStreak, levelFor, sessionXp, streakWeeks, summarize, weekStart } from '../plugin/skills/find-human-skills/scripts/lib/stats.mjs';

const TODAY = '2026-03-18'; // a Wednesday
const PROFILE = { ageBand: '18-plus', city: 'Valencia', hoursPerWeek: 5, budgetPerMonth: 40, currency: 'EUR', goals: ['meet people'] };
const WALK = { title: 'Evening walk', area: 'nature', kind: 'activity', why: 'outside', firstStep: 'shoes on' };
const POTTERY = {
  title: 'Cerámica & torno',
  area: 'craft',
  kind: 'place',
  why: 'hands',
  firstStep: 'email them',
  venue: 'Example Studio',
  sourceUrl: 'https://example.org/pottery',
  checkedAt: TODAY,
  cost: { amount: 30, period: 'month' },
};

let home;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'fhs-'));
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

const cli = (command, body, today = TODAY) =>
  run([command].flat(), {
    dir: home,
    input: () => (body === undefined ? '' : JSON.stringify(body)),
    today,
    open: () => assert.fail('tests must not open a browser'),
  });
const parsed = (...args) => JSON.parse(cli(...args));

const setup = () => {
  cli('profile', PROFILE);
  cli('add', [WALK, POTTERY]);
};

test('status on a fresh install reports no profile', () => {
  assert.equal(parsed('status').hasProfile, false);
});

test('profile requires the essentials and rejects unknown fields', () => {
  assert.throws(() => cli('profile', { ...PROFILE, goals: [] }), /goals/);
  assert.throws(() => cli('profile', { ...PROFILE, city: undefined }), /city is required/);
  assert.throws(() => cli('profile', { ...PROFILE, address: '1 Main St' }), /unknown field/);
});

test('every interview round fits the selection tool limits and the profile schema', () => {
  const doc = readFileSync(new URL('../plugin/skills/find-human-skills/references/interview.md', import.meta.url), 'utf8');
  const rounds = [...doc.matchAll(/```json\n([\s\S]*?)\n```/g)].map((match) => JSON.parse(match[1]).questions);
  assert.equal(rounds.length, 9);
  for (const questions of rounds) {
    assert.ok(questions.length <= 4);
    for (const { header, options, multiSelect } of questions) {
      assert.ok(header.length <= 12, header);
      assert.ok(options.length >= 2 && options.length <= 4, header);
      assert.equal(typeof multiSelect, 'boolean');
    }
  }
  const fields = [...doc.matchAll(/^Saves: (.*)$/gm)].flatMap((match) => [...match[1].matchAll(/`(\w+)`/g)].map((m) => m[1]));
  const source = readFileSync(new URL('../plugin/skills/find-human-skills/scripts/lib/validate.mjs', import.meta.url), 'utf8');
  for (const field of fields) assert.ok(source.includes(`'${field}'`), field);
});

test('profile keeps the detailed answers', () => {
  const detail = { blockers: ['Going alone'], structure: 'Fixed weekly class', dream: 'sail', learningMode: 'Online', onlineStyle: ['Self-paced courses'] };
  assert.deepEqual(parsed('profile', { ...PROFILE, ...detail }).saved.blockers, ['Going alone']);
  assert.equal(parsed('status').profile.dream, 'sail');
});

test('updating one answer keeps the rest of the profile', () => {
  cli('profile', { ...PROFILE, dream: 'sail', ratings: { body: 2 } });
  const { saved } = parsed('profile', { hoursPerWeek: 8, ratings: { mind: 4 } });
  assert.equal(saved.hoursPerWeek, 8);
  assert.equal(saved.dream, 'sail');
  assert.deepEqual(saved.ratings, { body: 2, mind: 4 });
  assert.equal(parsed('profile', { dream: null }).saved.dream, undefined);
});

test('doing a dropped skill again makes it active', () => {
  setup();
  cli('set-status', { skillId: 'evening-walk', status: 'dropped', reason: 'rain' });
  cli('log', { skillId: 'evening-walk' });
  const skill = parsed('status').skills.find((entry) => entry.id === 'evening-walk');
  assert.equal(skill.status, 'active');
  assert.equal(skill.statusReason, undefined);
});

test('generic words in a city name do not block titles', () => {
  cli('profile', { ...PROFILE, city: 'Gran Canaria' });
  assert.equal(parsed('add', { ...WALK, title: 'Gran Turismo evening' }).added.length, 1);
  assert.throws(() => cli('add', { ...WALK, title: 'Canaria walk' }), /must not contain/);
});

test('a place without a checked source is rejected', () => {
  cli('profile', PROFILE);
  assert.throws(() => cli('add', { ...POTTERY, sourceUrl: undefined }), /sourceUrl/);
  assert.throws(() => cli('add', { ...POTTERY, checkedAt: undefined }), /checkedAt/);
  assert.throws(() => cli('add', { ...POTTERY, checkedAt: '2026-01-01' }), /older than/);
  assert.throws(() => cli('add', { ...POTTERY, checkedAt: '2026-04-01' }), /future/);
  assert.throws(() => cli('add', { ...POTTERY, sourceUrl: 'javascript:alert(1)' }), /http/);
});

test('an activity cannot name a venue', () => {
  cli('profile', PROFILE);
  assert.throws(() => cli('add', { ...WALK, venue: 'Made Up Gym' }), /not allowed/);
});

test('one invalid item means nothing is added', () => {
  cli('profile', PROFILE);
  assert.throws(() => cli('add', [WALK, { ...WALK, area: 'nope' }]), /area/);
  assert.equal(parsed('status').skills.length, 0);
});

test('titles cannot carry the city or the venue onto the share card', () => {
  cli('profile', PROFILE);
  assert.throws(() => cli('add', { ...WALK, title: 'Walk around València' }), /must not contain/);
  assert.throws(() => cli('add', { ...POTTERY, title: 'Pottery at Example Studio' }), /must not contain/);
  cli('profile', { ...PROFILE, city: 'Valencia, Spain' });
  assert.throws(() => cli('add', { ...WALK, title: 'Valencia pottery' }), /must not contain/);
});

test('logging activates a skill and earns XP', () => {
  setup();
  const result = parsed('log', { skillId: 'ceramica-torno', minutes: 90, mood: 5 });
  assert.equal(result.totals.xp, 19);
  const skill = parsed('status').skills.find((entry) => entry.id === 'ceramica-torno');
  assert.equal(skill.status, 'active');
  assert.equal(skill.cost, '30 EUR / month');
});

test('log rejects unknown skills and future dates', () => {
  setup();
  assert.throws(() => cli('log', { skillId: 'nope' }), /Known ids/);
  assert.throws(() => cli('log', { skillId: 'evening-walk', date: '2026-03-19' }), /future/);
  assert.throws(() => cli('log', { skillId: 'evening-walk', date: '2026-02-30' }), /real date/);
});

test('set-status stores the reason and review flags signals', () => {
  setup();
  cli('set-status', { skillId: 'ceramica-torno', status: 'dropped', reason: 'too messy' });
  const later = parsed('review', undefined, '2026-03-30').skills;
  assert.deepEqual(later.map((entry) => [entry.id, entry.signal]), [['evening-walk', 'never-started']]);
});

test('review compares two weeks of sessions with the weekly target', () => {
  cli('profile', PROFILE);
  cli('add', [1, 2, 3].map((n) => ({ ...WALK, title: `Walk ${n}`, weeklyTarget: n === 2 ? 2 : 1, status: 'active' })), '2026-02-01');
  const logTimes = (skillId, times) => {
    for (let i = 0; i < times; i += 1) cli('log', { skillId });
  };
  logTimes('walk-1', 2);
  logTimes('walk-2', 2);
  logTimes('walk-3', 4);
  assert.deepEqual(parsed('review').skills.map((entry) => entry.signal), ['on-track', 'below-target', 'ready-for-more']);
});

test('a stale lock is recovered and no lock is left behind', () => {
  const lock = join(home, '.lock');
  writeFileSync(lock, '1');
  utimesSync(lock, new Date(0), new Date(0));
  cli('profile', PROFILE);
  assert.ok(!existsSync(lock));
});

test('dashboard embeds data without letting it break out of the script tag', () => {
  cli('profile', PROFILE);
  cli('add', { ...WALK, title: '</script><img src=x onerror=alert(1)> $& walk' });
  const output = cli(['dashboard', '--no-open']);
  const html = readFileSync(join(home, 'dashboard.html'), 'utf8');
  assert.match(output, /^Dashboard: file:/);
  assert.ok(!html.includes('</script><img'));
  assert.ok(!html.includes('__FHS_DATA__'));
  const embedded = html.match(/<script type="application\/json" id="fhs-data">([\s\S]*?)<\/script>/)[1];
  assert.match(JSON.parse(embedded).skills[0].title, /\$& walk/);
});

test('fonts are inlined into the dashboard', () => {
  const html = renderDashboard({}, '<style>/*__FHS_FONTS__*/</style>__FHS_DATA__');
  assert.equal(html.match(/@font-face/g).length, 3);
  assert.ok(!html.includes('__FHS_FONTS__'));
});

test('template without a placeholder fails loudly', () => {
  assert.throws(() => renderDashboard({}, '<html></html>'), /placeholder/);
});

test('card leaks no location, venue or note', () => {
  setup();
  cli('log', { skillId: 'ceramica-torno', note: 'secret note' });
  const output = cli('card');
  assert.match(output, /ceramica-torno/);
  for (const secret of ['Valencia', 'Example Studio', 'secret note', 'example.org']) {
    assert.ok(!output.includes(secret), secret);
  }
});

test('the card carries the owner name', () => {
  cli('profile', { ...PROFILE, nickname: 'Sam' });
  assert.match(cli('card'), /Sam's human skills/);
});

test('data is private, backed up, and forget deletes only its own files', () => {
  setup();
  const file = join(home, 'data.json');
  if (process.platform !== 'win32') assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.ok(existsSync(`${file}.bak`));
  writeFileSync(join(home, 'keep.txt'), 'mine');
  assert.throws(() => cli('forget'), /--yes/);
  cli(['forget', '--yes']);
  assert.ok(!existsSync(file));
  assert.ok(!existsSync(`${file}.bak`));
  assert.ok(existsSync(join(home, 'keep.txt')));
});

test('a corrupted data file is reported, not overwritten', () => {
  writeFileSync(join(home, 'data.json'), '{oops');
  assert.throws(() => cli('profile', PROFILE), /not valid JSON/);
  assert.equal(readFileSync(join(home, 'data.json'), 'utf8'), '{oops');
});

test('progress math', () => {
  assert.equal(weekStart('2026-03-22'), '2026-03-16');
  assert.equal(sessionXp({ minutes: 600 }), 22);
  assert.deepEqual(levelFor(50), { level: 2, xpIntoLevel: 0, xpForNextLevel: 150 });
  const logs = ['2026-03-10', '2026-03-03'].map((date) => ({ date }));
  assert.equal(streakWeeks(logs, TODAY), 2);
  assert.equal(streakWeeks(logs, '2026-03-25'), 0);
});

test('the heatmap covers twelve weeks up to today', () => {
  setup();
  cli('log', { skillId: 'evening-walk' });
  const data = JSON.parse(readFileSync(join(home, 'data.json'), 'utf8'));
  const { days } = summarize(data, TODAY);
  assert.equal(days.length, 80); // 11 full weeks plus Monday to Wednesday
  assert.deepEqual(days.at(-1), { date: TODAY, sessions: 1 });
});

test('every skill resolves to an icon', () => {
  assert.equal(iconName({ title: 'Wheel pottery', area: 'craft' }), 'pottery');
  assert.equal(iconName({ title: 'Something odd', area: 'craft' }), 'hammer');
  assert.equal(iconName({ title: 'Senderismo los domingos', area: 'nature' }), 'person-simple-hike');
  assert.equal(iconName({ title: 'Start something', area: 'art' }), 'palette');
  assert.equal(iconName({ icon: 'guitar', title: 'Evening walk' }), 'guitar');
  assert.equal(iconName({ icon: 'nope' }), 'star');
  for (const name of Object.values(AREA_ICONS)) assert.ok(ICONS[name], name);
  for (const path of Object.values(UI_ICONS)) assert.ok(path);
});

test('every keyword rule points at a real icon', () => {
  const source = readFileSync(new URL('../plugin/skills/find-human-skills/scripts/lib/icons.mjs', import.meta.url), 'utf8');
  const rules = [...source.matchAll(/^  \['([a-z0-9-]+)', '/gm)].map((match) => match[1]);
  assert.ok(rules.length > 80);
  for (const name of rules) assert.ok(ICONS[name], name);
});

test('custom icons accept path data and nothing else', () => {
  cli('profile', PROFILE);
  const added = parsed('add', { ...WALK, iconPath: 'M32 32h192v192H32z' }).added[0];
  assert.equal(added.iconPath, 'M32 32h192v192H32z');
  assert.throws(() => cli('add', { ...WALK, iconPath: '<script>alert(1)</script>' }), /path data/);
  assert.throws(() => cli('add', { ...WALK, iconPath: 'M0 0"/><img src=x>' }), /path data/);
  assert.throws(() => cli('add', { ...WALK, icon: 'unicorn' }), /icon must be one of/);
});

test('achievements never run out and are announced when earned', () => {
  const track = { steps: [1, 5], then: 10 };
  assert.deepEqual([0, 1, 2, 9].map((index) => threshold(track, index)), [1, 5, 15, 85]);
  assert.equal(rankName(8), 'Diamond +3');
  setup();
  const first = parsed('log', { skillId: 'evening-walk', note: 'hi' });
  assert.ok(first.unlocked.some((entry) => entry.title === 'Showing up' && entry.rank === 'Bronze'));
  assert.ok(first.almostThere.next > first.almostThere.value);
  assert.ok(!parsed('log', { skillId: 'evening-walk' }).unlocked.some((entry) => entry.title === 'Showing up'));
});

test('an earned streak is kept after a break', () => {
  const logs = ['2026-01-05', '2026-01-12', '2026-01-19', '2026-03-02'].map((date) => ({ date }));
  assert.equal(bestStreak(logs), 3);
});

test('the plugin folder stays submittable', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  assert.equal(JSON.parse(read('.claude-plugin/marketplace.json')).plugins[0].source, './plugin');
  const manifest = JSON.parse(read('plugin/.claude-plugin/plugin.json'));
  assert.equal(manifest.version, JSON.parse(read('package.json')).version);
  assert.ok(existsSync(new URL('../plugin/README.md', import.meta.url)));
  assert.doesNotMatch(read('plugin/skills/find-human-skills/SKILL.md'), /^allowed-tools:/m);
  const scripts = new URL('../plugin/skills/find-human-skills/scripts/', import.meta.url);
  for (const file of readdirSync(scripts, { recursive: true }).filter((name) => name.endsWith('.mjs'))) {
    const source = readFileSync(new URL(file, scripts), 'utf8');
    assert.doesNotMatch(source, /process\.env|^#!/, file);
  }
});

test('slugs are unique and never empty', () => {
  assert.equal(slug('Yoga!', new Set(['yoga'])), 'yoga-2');
  assert.equal(slug('🎨', new Set()), 'skill');
});

test('SKILL.md follows the Agent Skills naming and size limits', () => {
  const text = readFileSync(new URL('../plugin/skills/find-human-skills/SKILL.md', import.meta.url), 'utf8');
  const [, frontmatter] = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.match(frontmatter, /^name: find-human-skills$/m);
  assert.ok(frontmatter.match(/^description: (.*)$/m)[1].length <= 1024);
  assert.ok(text.split('\n').length < 500);
});

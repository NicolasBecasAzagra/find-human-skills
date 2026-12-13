// Builds a dashboard from made-up data, for design work and screenshots. Never touches real data.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../plugin/skills/find-human-skills/scripts/human.mjs';
import { addDays } from '../plugin/skills/find-human-skills/scripts/lib/stats.mjs';

const env = { FIND_HUMAN_SKILLS_HOME: mkdtempSync(join(tmpdir(), 'fhs-demo-')) };
const now = new Date().toISOString().slice(0, 10);
const call = (argv, body, today = now) => run(argv, { env, today, input: () => JSON.stringify(body), ...(argv.includes('--no-open') || argv[0] !== 'dashboard' ? { open: () => {} } : {}) });
const start = addDays(now, -69);
const source = { sourceUrl: 'https://example.org/demo', checkedAt: start };

call(['profile'], {
  nickname: 'Alex', ageBand: '18-plus', city: 'Sampletown', hoursPerWeek: 6, budgetPerMonth: 50, currency: 'EUR',
  goals: ['Make friends outside work', 'Move more'],
  ratings: { body: 2, mind: 4, craft: 1, art: 3, people: 2, nature: 2, work: 4, give: 1 },
});
call(['add'], [
  { title: 'Wheel pottery', area: 'craft', kind: 'place', venue: 'Example Studio', schedule: 'Thu 19:00', cost: { amount: 35, period: 'month' }, why: 'Something you make with your hands, same faces every week', firstStep: 'Ask about the free trial', status: 'active', ...source },
  { title: 'Sunday hikes', area: 'nature', kind: 'place', venue: 'Example Hiking Club', schedule: 'Sun 09:00', cost: { period: 'free' }, why: 'Fresh air and easy conversation', firstStep: 'Join the beginner route', status: 'active', ...source },
  { title: 'Sign language basics', area: 'people', kind: 'online', cost: { period: 'free' }, why: 'A new way to talk to people', firstStep: 'Watch lesson one', status: 'active', ...source },
  { title: 'Evening walk', area: 'body', kind: 'activity', why: 'Zero friction movement', firstStep: 'Walk 20 minutes after dinner', weeklyTarget: 3, status: 'active' },
  { title: 'Repair cafe', area: 'give', kind: 'activity', why: 'Fix things with neighbours', firstStep: 'Find one broken object', status: 'suggested' },
  { title: 'Morning run', area: 'body', kind: 'activity', why: 'Cheap cardio', firstStep: 'Run five minutes', status: 'dropped' },
], start);

const daysAgo = {
  'wheel-pottery': [59, 52, 45, 31, 24, 17, 10, 3],
  'sunday-hikes': [49, 35, 21, 14, 7, 0],
  'sign-language-basics': [26, 19, 12, 6, 1],
  'evening-walk': [41, 38, 30, 27, 20, 18, 13, 11, 9, 5, 4, 2, 1],
};
for (const [skillId, offsets] of Object.entries(daysAgo)) {
  for (const offset of offsets) {
    const note = offset === 3 ? { note: 'Made something that is almost a bowl' } : {};
    call(['log'], { skillId, date: addDays(now, -offset), minutes: skillId === 'evening-walk' ? 30 : 100, mood: 4, ...note });
  }
}
console.log(call(process.argv.includes('--open') ? ['dashboard'] : ['dashboard', '--no-open']));

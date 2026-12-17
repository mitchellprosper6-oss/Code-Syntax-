// Seed loading, export and import. Uses only the db.js data layer.

import * as db from './db.js';
import { uid, today, hasDate, isClosed } from './util.js';
import { newProject, newExam, newSkill, newLandmark, newTask, newTopic, defaultLevelDescriptions } from './model.js';
import { SKILL_PACKS, normName } from './skill-packs.js';
import { PROJECT_PACKS } from './project-packs.js';
import { EXAM_PACKS } from './exam-packs.js';

export async function seedIfFirstRun() {
  if (await db.getMeta('seeded', false)) return false;
  const res = await fetch('seed.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('Could not load seed.json');
  await applySeed(await res.json());
  return true;
}

export async function applySeed(seed) {
  const now = new Date().toISOString();
  const stamp = (r) => ({ id: uid(), createdAt: now, updatedAt: now, ...r });

  const sections = seed.sections.map((s, i) => stamp({ key: s.key, name: s.name, order: i, subgroups: s.subgroups || [] }));
  const secId = Object.fromEntries(sections.map((s) => [s.key, s.id]));
  await db.putMany('sections', sections);
  await db.putMany('projects', seed.projects.map((p) => stamp(newProject(p))));
  await db.putMany('exams', seed.exams.map((e) => stamp(newExam(e))));
  await db.putMany('skills', seed.skills.map((s, i) => stamp(expandSkill(s, secId[s.section], i))));
  await db.setMeta('lists', seed.lists);
  await db.setMeta('schemaVersion', db.SCHEMA_VERSION);
  await db.setMeta('seeded', today());
  // seed.json already contains every skill pack.
  await db.setMeta('skillPacks', SKILL_PACKS.map((p) => p.id));
}

/** Compact seed/pack skill → full skill record (without id/timestamps). */
function expandSkill(s, sectionId, order) {
  const { section, aliases, landmarks, quickLogMinutes, quickLogNote, dailyTargetMin, resources, ...rest } = s;
  return newSkill({
    ...rest,
    order,
    sectionId,
    landmarks: landmarks.map(newLandmark),
    resources: (resources || []).map((r) => ({ id: uid(), notes: '', ...r })),
    quickLog: { minutes: quickLogMinutes || 30, note: quickLogNote || 'Practice session' },
    dailyTargetMin: dailyTargetMin || 0,
  });
}

/**
 * Add skill packs that haven't run in this browser yet. Only adds what's missing (matched by name
 * or alias across all sections), so existing skills and their progress are left exactly as they are.
 * A pack's `moveSkills` changes only the section and sub-group of an existing skill, and its
 * `finalLandmarks` sets the last landmark of an existing skill (see step 4).
 */
export async function applySkillPacks() {
  const done = (await db.getMeta('skillPacks', [])) || [];
  const todo = SKILL_PACKS.filter((p) => !done.includes(p.id));
  if (!todo.length) return [];
  const sections = await db.getAll('sections');
  const skills = await db.getAll('skills');
  const added = [];
  // A tracker with nothing in it (e.g. after "Delete all data") stays empty.
  if (sections.length || skills.length) {
    for (const pack of todo) {
      // 1. Sections and sub-groups.
      const secId = {};
      for (const want of pack.sections) {
        let sec = sections.find((x) => x.key === want.key) || sections.find((x) => normName(x.name) === normName(want.name));
        if (!sec) {
          sec = await db.put('sections', { key: want.key, name: want.name, order: sections.length, subgroups: [] });
          sections.push(sec);
        }
        let subs = [...(sec.subgroups || [])];
        for (const [key, from, to] of pack.renameSubgroups || []) {
          if (key !== want.key || !subs.includes(from)) continue;
          subs = subs.includes(to) ? subs.filter((g) => g !== from) : subs.map((g) => (g === from ? to : g));
          for (const k of skills.filter((k) => k.sectionId === sec.id && k.subgroup === from)) {
            k.subgroup = to;
            await db.put('skills', k);
          }
        }
        for (const g of want.subgroups) if (!subs.includes(g)) subs.push(g);
        if (subs.join('\n') !== (sec.subgroups || []).join('\n')) {
          sec.subgroups = subs;
          Object.assign(sec, await db.put('sections', sec));
        }
        secId[want.key] = sec.id;
      }
      // 2. Existing skills that move to another section or sub-group. Nothing else about them changes.
      let order = Math.max(0, ...skills.map((k) => k.order ?? 0)) + 1;
      for (const mv of pack.moveSkills || []) {
        const names = [mv.name, ...(mv.aliases || [])].map(normName);
        const to = secId[mv.section];
        if (!to) continue;
        for (const k of skills.filter((k) => names.includes(normName(k.name)))) {
          if (mv.from && k.sectionId !== secId[mv.from]) continue;
          if (k.sectionId === to && k.subgroup === mv.subgroup) continue;
          Object.assign(k, await db.put('skills', { ...k, sectionId: to, subgroup: mv.subgroup, order: order++ }));
        }
      }
      // 3. Skills that don't exist yet, in any section.
      const have = new Set(skills.map((k) => normName(k.name)));
      for (const def of pack.skills) {
        const names = [def.name, ...(def.aliases || [])].map(normName);
        if (names.some((n) => have.has(n))) continue;
        const rec = await db.put('skills', expandSkill(def, secId[def.section], order++));
        skills.push(rec);
        names.forEach((n) => have.add(n));
        added.push(rec.name);
      }
      // 4. A last landmark for existing skills (e.g. a certificate as the final step). A landmark with the same
      //    text, or else the first one matching `replace`, becomes it and keeps its ticked state; otherwise it is
      //    added. Either way it ends up last. `resource` is added once (matched by URL).
      for (const fl of pack.finalLandmarks || []) {
        const names = [fl.name, ...(fl.aliases || [])].map(normName);
        const re = fl.replace ? new RegExp(fl.replace, 'i') : null;
        for (const k of skills.filter((k) => names.includes(normName(k.name)))) {
          const before = k.landmarks || [];
          const lms = before.map((l) => ({ ...l }));
          let i = lms.findIndex((l) => normName(l.text) === normName(fl.text));
          if (i < 0 && re) i = lms.findIndex((l) => re.test(l.text));
          lms.push(i >= 0 ? { ...lms.splice(i, 1)[0], text: fl.text } : newLandmark(fl.text));
          const upd = { ...k, landmarks: lms };
          // Level descriptions follow the landmarks unless they were edited by hand.
          if (JSON.stringify(k.levelDescriptions || null) === JSON.stringify(defaultLevelDescriptions(before))) upd.levelDescriptions = defaultLevelDescriptions(lms);
          const res = k.resources || [];
          if (fl.resource && !res.some((r) => r.url === fl.resource.url)) upd.resources = [...res, { id: uid(), notes: '', ...fl.resource }];
          Object.assign(k, await db.put('skills', upd));
        }
      }
    }
  }
  await db.setMeta('skillPacks', [...done, ...todo.map((p) => p.id)]);
  return added;
}

/**
 * Move one project's deadline and spread its unticked dated tasks over the pack's day windows,
 * keeping their order. Returns the updated record, or null when the project isn't affected:
 * only open projects in `category`, outside `exceptModules`, due from `dueFrom` (default today) up to the new deadline.
 */
function retimeProject(p, rt) {
  const t = today();
  if (rt.category && p.category !== rt.category) return null;
  if (isClosed(p) || !hasDate(p.deadline)) return null;
  if ((rt.exceptModules || []).some((m) => normName(m) === normName(p.module))) return null;
  if (p.deadline.date < (rt.dueFrom || t) || p.deadline.date >= rt.deadline) return null;
  const days = [];
  for (const [from, to] of rt.windows || []) {
    for (const d = new Date(`${from}T12:00`); d <= new Date(`${to}T12:00`); d.setDate(d.getDate() + 1)) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (iso >= t && iso < rt.deadline) days.push(iso);
    }
  }
  const tasks = (p.tasks || []).map((x) => ({ ...x }));
  const move = tasks.map((x, i) => ({ x, i })).filter(({ x }) => !x.done && x.due).sort((a, b) => a.x.due.localeCompare(b.x.due) || a.i - b.i);
  if (days.length) move.forEach(({ x }, k) => { x.due = days[Math.max(0, Math.floor(((k + 1) * days.length) / move.length) - 1)]; });
  return { ...p, deadline: { date: rt.deadline, tbc: false, approxMonth: null }, tasks };
}

/**
 * A pack entry with `update: true` changes only what it names on a project that exists: `deadline`;
 * `taskEdits` ([{name, newName, due, done}], matched by the old or new name); and `replaceText`
 * ({description: [[old, new]]}). Ticked tasks keep their date.
 */
function updateProject(p, def) {
  const upd = { ...p, tasks: (p.tasks || []).map((x) => ({ ...x })) };
  if (def.deadline) upd.deadline = def.deadline;
  for (const ed of def.taskEdits || []) {
    const names = [ed.name, ed.newName].filter(Boolean).map(normName);
    const x = upd.tasks.find((t) => names.includes(normName(t.name)));
    if (!x) continue;
    if (ed.newName) x.name = ed.newName;
    if (ed.due && !x.done) x.due = ed.due;
    if (ed.done && !x.done) Object.assign(x, { done: true, doneAt: today() });
  }
  for (const [k, pairs] of Object.entries(def.replaceText || {})) {
    for (const [from, to] of pairs) if (typeof upd[k] === 'string' && !upd[k].includes(to)) upd[k] = upd[k].replace(from, to);
  }
  return upd;
}

/**
 * Add project packs that haven't run in this browser yet. A project is added only if no project
 * has the same title, so existing projects and their progress are left exactly as they are.
 * An entry with `merge: true` instead adds its missing tasks (by name) to the matching project,
 * appends `appendDescription` below the existing description, and moves a not-started project
 * to in progress; with no match, it is added as a new project.
 */
export async function applyProjectPacks() {
  const done = (await db.getMeta('projectPacks', [])) || [];
  const todo = PROJECT_PACKS.filter((p) => !done.includes(p.id));
  if (!todo.length) return [];
  const added = [];
  // A tracker with nothing in it (e.g. after "Delete all data") stays empty.
  const inUse = (await db.getAll('sections')).length || (await db.getAll('skills')).length;
  if (inUse) {
    const projects = await db.getAll('projects');
    for (const pack of todo) {
      if (pack.addUntil && today() > pack.addUntil) continue;
      if (pack.retime) {
        for (const p of projects) {
          const rec = retimeProject(p, pack.retime);
          if (rec) Object.assign(p, await db.put('projects', rec));
        }
      }
      for (const mv of pack.moveTasks || []) {
        for (const p of projects) {
          if ((mv.category && p.category !== mv.category) || isClosed(p)) continue;
          const tasks = (p.tasks || []).map((x) => (!x.done && x.due === mv.from ? { ...x, due: mv.to } : x));
          if (tasks.some((x, i) => x !== p.tasks[i])) Object.assign(p, await db.put('projects', { ...p, tasks }));
        }
      }
      for (const def of pack.projects || []) {
        const { merge, update, match = {}, appendDescription, ...fields } = def;
        const titles = [fields.title, ...(match.titles || [])].map(normName);
        let p = projects.find((x) => titles.includes(normName(x.title)));
        if (update) {
          if (p) Object.assign(p, await db.put('projects', updateProject(p, def)));
          continue;
        }
        if (!p && merge && match.module) {
          p = projects.find((x) => normName(x.module) === normName(match.module) && (!match.type || x.type === match.type) && !isClosed(x));
        }
        if (!p) {
          const description = [fields.description, appendDescription].filter(Boolean).join('\n\n');
          const rec = await db.put('projects', newProject({ ...fields, description, tasks: (fields.tasks || []).map((t) => newTask(t)) }));
          projects.push(rec);
          added.push(rec.title);
          continue;
        }
        if (!merge) continue;
        const have = new Set((p.tasks || []).map((t) => normName(t.name)));
        const upd = { ...p, tasks: [...(p.tasks || []), ...(fields.tasks || []).filter((t) => !have.has(normName(t.name))).map((t) => newTask(t))] };
        const cur = (p.description || '').trim();
        if (appendDescription && !cur.includes(appendDescription)) upd.description = cur ? `${cur}\n\n${appendDescription}` : appendDescription;
        if (p.status === 'not-started') upd.status = 'in-progress';
        Object.assign(p, await db.put('projects', upd));
        added.push(p.title);
      }
    }
  }
  await db.setMeta('projectPacks', [...done, ...todo.map((p) => p.id)]);
  return added;
}

/** Fill empty topic notes from a {topic name: Markdown} map. Notes you've written are never replaced. */
function withTopicNotes(topics, topicNotes) {
  if (!topicNotes) return topics;
  const byName = new Map(Object.entries(topicNotes).map(([k, v]) => [normName(k), v]));
  return topics.map((t) => (!String(t.notes || '').trim() && byName.has(normName(t.name)) ? { ...t, notes: byName.get(normName(t.name)) } : t));
}

/**
 * Write an exam's revision plan from a pack: keep the finished and past sessions of any existing plan,
 * replace its future unfinished ones with the pack's sessions from today on. Sessions whose topic
 * isn't on the exam (e.g. you deleted it) are skipped.
 */
async function writePlan(exam, plan) {
  if (!plan) return;
  const t = today();
  const byName = new Map((exam.topics || []).map((x) => [normName(x.name), x.id]));
  const existing = await db.get('plans', exam.id);
  const keep = (existing?.items || []).filter((it) => it.done || it.date < t);
  const items = plan.items
    .filter(([date]) => date >= t)
    .map(([date, name, kind, minutes]) => {
      const topicId = name ? byName.get(normName(name)) : null;
      return name && !topicId ? null : { id: uid(), date, topicId, kind, minutes, done: false, doneAt: null };
    })
    .filter(Boolean);
  if (!items.length && !existing) return;
  await db.put('plans', { ...(existing || {}), id: exam.id, examId: exam.id, settings: plan.settings, items: [...keep, ...items].sort((a, b) => a.date.localeCompare(b.date)) });
}

/** Add empty practice tests linked to an exam, unless a test with the same title exists. */
async function addTests(exam, tests) {
  if (!tests?.length) return;
  const have = new Set((await db.getAll('tests')).map((x) => normName(x.title)));
  for (const t of tests) {
    if (have.has(normName(t.title))) continue;
    await db.put('tests', { title: t.title, description: t.description ?? 'Questions to be added.', examId: exam.id, timeLimitMin: t.timeLimitMin ?? null, questions: [] });
    have.add(normName(t.title));
  }
}

/**
 * Apply exam packs that haven't run in this browser yet. A matched exam is filled in, never
 * replaced: its existing topics, ratings, notes and firm date stay (see js/exam-packs.js).
 */
export async function applyExamPacks() {
  const done = (await db.getMeta('examPacks', [])) || [];
  const todo = EXAM_PACKS.filter((p) => !done.includes(p.id));
  if (!todo.length) return [];
  const changed = [];
  // A tracker with nothing in it (e.g. after "Delete all data") stays empty.
  const inUse = (await db.getAll('sections')).length || (await db.getAll('skills')).length;
  if (inUse) {
    const exams = await db.getAll('exams');
    for (const pack of todo) {
      if (pack.addUntil && today() > pack.addUntil) continue;
      for (const def of pack.exams) {
        const { match = {}, topics = [], ...fields } = def;
        const titles = [fields.title, ...(match.titles || [])].map(normName);
        let e = exams.find((x) => titles.includes(normName(x.title)));
        const byTitle = !!e;
        if (!e && match.module) {
          // Same module and type: prefer one still TBC, else one dated within two weeks of the pack's date.
          const cands = exams.filter((x) => normName(x.module) === normName(match.module) && (!match.type || x.type === match.type));
          const near = (x) => hasDate(x.date) && hasDate(fields.date) && Math.abs(Date.parse(x.date.date) - Date.parse(fields.date.date)) <= 14 * 864e5;
          e = cands.find((x) => !hasDate(x.date)) || cands.find(near);
        }
        const { topicNotes, plan, tests, setDate, replaceText, updateOnly, ...base } = fields;
        if (!e && updateOnly) continue;
        if (!e) {
          const rec = await db.put('exams', newExam({ ...base, topics: withTopicNotes(topics.map((t) => newTopic(t)), topicNotes) }));
          exams.push(rec);
          await writePlan(rec, plan);
          await addTests(rec, tests);
          changed.push(rec.title);
          continue;
        }
        const upd = { ...e };
        if (byTitle) upd.title = base.title;
        if (base.date && (setDate || !hasDate(e.date))) upd.date = base.date;
        for (const k of ['time', 'durationMin', 'room', 'seat']) if (base[k] != null && base[k] !== '') upd[k] = base[k];
        // Swap outdated text for new text; if you've edited the old text away, the new text goes first.
        for (const [k, pairs] of Object.entries(replaceText || {})) {
          let cur = upd[k] || '';
          for (const [from, to] of pairs) {
            if (cur.includes(to)) continue;
            cur = cur.includes(from) ? cur.replace(from, to) : cur ? `${to}\n${cur}` : to;
          }
          upd[k] = cur;
        }
        for (const k of ['formatNotes', 'syllabus']) {
          const cur = (upd[k] || '').trim();
          const add = (base[k] || '').trim();
          if (!add || cur.includes(add)) continue;
          upd[k] = !cur || (match.placeholders || []).includes(cur) ? add : `${cur}\n\n${add}`;
        }
        const have = new Set((e.topics || []).map((t) => normName(t.name)));
        upd.topics = withTopicNotes([...(e.topics || []), ...topics.filter((t) => !have.has(normName(t))).map((t) => newTopic(t))], topicNotes);
        Object.assign(e, await db.put('exams', upd));
        await writePlan(e, plan);
        await addTests(e, tests);
        changed.push(upd.title);
      }
    }
  }
  await db.setMeta('examPacks', [...done, ...todo.map((p) => p.id)]);
  return changed;
}

/** Upgrade data saved by older versions of the site. */
export async function migrate() {
  const v = (await db.getMeta('schemaVersion', 1)) || 1;
  if (v < 2) {
    // v2: daily practice targets (drawing skills default to 2 hours a day).
    for (const s of await db.getAll('skills')) {
      if (s.dailyTargetMin == null) await db.put('skills', { ...s, dailyTargetMin: s.quickLog?.minutes >= 120 ? s.quickLog.minutes : 0 });
    }
  }
  if (v < db.SCHEMA_VERSION) await db.setMeta('schemaVersion', db.SCHEMA_VERSION);
  await applySkillPacks();
  await applyProjectPacks();
  await applyExamPacks();
}

// ---------- export ----------
const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

async function dataUrlToBlob(url) {
  const res = await fetch(url);
  return res.blob();
}

export async function buildExport() {
  const stores = {};
  for (const s of db.STORES) {
    const rows = await db.getAll(s);
    if (s === 'files') {
      stores[s] = await Promise.all(rows.map(async (f) => ({ ...f, blob: f.blob ? await blobToDataUrl(f.blob) : null })));
    } else stores[s] = s === 'meta' ? rows.filter((m) => m.key !== 'lastExport') : rows;
  }
  return { app: 'tracker', schemaVersion: db.SCHEMA_VERSION, exportedAt: new Date().toISOString(), stores };
}

export async function exportAll() {
  const data = await buildExport();
  const text = JSON.stringify(data);
  await db.setMeta('lastExport', data.exportedAt);
  return { filename: `tracker-backup-${today()}.json`, text };
}

export function validateBackup(data) {
  if (!data || data.app !== 'tracker' || typeof data.stores !== 'object') throw new Error('This is not a tracker backup file.');
  if ((data.schemaVersion || 0) > db.SCHEMA_VERSION) throw new Error('This backup comes from a newer version of the site. Reload the page and try again.');
  for (const s of Object.keys(data.stores)) if (!db.STORES.includes(s)) throw new Error(`Unknown section in backup: ${s}`);
  return true;
}

/** Replace all data with a backup. */
export async function importAll(data) {
  validateBackup(data);
  const lastExport = await db.getMeta('lastExport');
  await db.clearAll();
  for (const s of db.STORES) {
    let rows = data.stores[s] || [];
    if (s === 'files') rows = await Promise.all(rows.map(async (f) => ({ ...f, blob: f.blob ? await dataUrlToBlob(f.blob) : null })));
    await db.putMany(s, rows);
  }
  await db.setMeta('schemaVersion', data.schemaVersion || 1);
  await migrate();
  await db.setMeta('seeded', (await db.getMeta('seeded')) || today());
  // The backup was made at exportedAt, so that is effectively the latest export on this device too.
  await db.setMeta('lastExport', data.exportedAt || lastExport);
}

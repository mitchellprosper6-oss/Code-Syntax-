// Seed loading, export and import. Uses only the db.js data layer.

import * as db from './db.js';
import { uid, today, hasDate, isClosed } from './util.js';
import { newProject, newExam, newSkill, newLandmark, newTask, newTopic } from './model.js';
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
 * A pack's `moveSkills` changes only the section and sub-group of an existing skill.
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
    }
  }
  await db.setMeta('skillPacks', [...done, ...todo.map((p) => p.id)]);
  return added;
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
      for (const def of pack.projects) {
        const { merge, match = {}, appendDescription, ...fields } = def;
        const titles = [fields.title, ...(match.titles || [])].map(normName);
        let p = projects.find((x) => titles.includes(normName(x.title)));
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
        if (!e) {
          const rec = await db.put('exams', newExam({ ...fields, topics: topics.map((t) => newTopic(t)) }));
          exams.push(rec);
          changed.push(rec.title);
          continue;
        }
        const upd = { ...e };
        if (byTitle) upd.title = fields.title;
        if (!hasDate(e.date) && fields.date) upd.date = fields.date;
        for (const k of ['formatNotes', 'syllabus']) {
          const cur = (e[k] || '').trim();
          const add = (fields[k] || '').trim();
          if (!add || cur.includes(add)) continue;
          upd[k] = !cur || (match.placeholders || []).includes(cur) ? add : `${cur}\n\n${add}`;
        }
        const have = new Set((e.topics || []).map((t) => normName(t.name)));
        upd.topics = [...(e.topics || []), ...topics.filter((t) => !have.has(normName(t))).map((t) => newTopic(t))];
        Object.assign(e, await db.put('exams', upd));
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

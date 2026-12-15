# Data model

Everything is stored in the browser. Nothing is sent to a server, except the optional direct AI mode
(see the README).

- **IndexedDB** database `tracker-db` (version 2) holds all records and uploaded files.
- **localStorage** holds small per-device settings under `tracker-` keys.
- All access goes through [`js/db.js`](../js/db.js). No other module touches browser storage.

All GitHub Pages sites under `mitchellprosper6-oss.github.io` share one browser origin. That is why every
name starts with `tracker-`. The old Syntax Register / Code Foundry keys (`register.*`, `foundry.*`) are
never read.

## Conventions

- Every record has `id` (UUID), `createdAt` and `updatedAt` (ISO timestamps), set by `db.put`.
- Calendar dates are `YYYY-MM-DD` strings in local time. Months are `YYYY-MM`.
- A **When** object is used for deadlines and exam dates:
  `{ date: "2026-12-08" | null, tbc: boolean, approxMonth: "2027-01" | null }`.
  No date always means TBC. A date with `tbc: true` means a tentative date.
- **Category** is `"uni" | "work" | "personal"`.
- A **Focus** object is `{ flag: boolean, note: string }`.

## Object stores

### `projects`
| Field | Type | Notes |
|---|---|---|
| `title`, `module`, `description` | string | |
| `category` | Category | |
| `type` | string | From the editable list in Settings (`meta.lists.projectTypes`). |
| `deadline` | When | |
| `status` | `"not-started" \| "in-progress" \| "submitted" \| "done"` | Submitted/Done projects drop off "Upcoming". |
| `criteria` | `{id, name, weight (% or null), selfRating (1–5 or null), notes, focus: Focus}[]` | Starts empty. |
| `tasks` | `{id, name, weight (number or null), due (date or null), done, doneAt, focus: Focus}[]` | Ordered. |
| `progressOverride` | number 0–100 \| null | Manual completion %. `null` = calculated. |
| `log` | `{id, date, minutes, text}[]` | Progress log. |
| `fileIds` | string[] | References into `files`. |

**Completion %** = done task weight ÷ total task weight × 100, where a task with no weight counts as 1.
`progressOverride` replaces it when set. With no tasks, Submitted/Done counts as 100%, otherwise 0%.
**Self-assessed estimate** = Σ(weight × rating/5) ÷ Σ weight over the rated criteria.

### `exams`
| Field | Type | Notes |
|---|---|---|
| `title`, `module`, `formatNotes`, `syllabus` | string | |
| `category` | Category | |
| `type` | string | From `meta.lists.examTypes`. |
| `date` | When | |
| `time` | string | Start time, `HH:MM` (optional). |
| `durationMin` | number \| null | Length in minutes (optional). With `time`, the calendar file makes a timed event (2 hours if not set). |
| `room`, `seat` | string | Where you sit the exam (optional). Shown with the time on the exam page, the exams list, Today, Upcoming and the calendar. |
| `topics` | `{id, name, rating, history: {date, at, rating}[], notes?}[]` | `rating` is `"confident" \| "practice" \| "unknown"`. Every change adds a history entry. `notes` is Markdown study notes (topic page). |

**Readiness** = topics rated Confident ÷ all topics.

### `files`
| Field | Type | Notes |
|---|---|---|
| `name`, `mime`, `size` | | |
| `kind` | `"pdf" \| "docx" \| "md" \| "txt" \| "image" \| "other"` | |
| `blob` | Blob | The original file. |
| `extractedText` | string | From pdf.js / mammoth.js / plain text. Empty for images. |
| `extractNote` | string | For example "No text found — this PDF may be scanned images." |
| `uploadedAt` | ISO timestamp | |

### `tests`
| Field | Type | Notes |
|---|---|---|
| `title`, `description` | string | |
| `examId` | string \| null | |
| `timeLimitMin` | number \| null | Default for timed mode. |
| `questions` | Question[] | Ordered. |

**Question** = `{id, kind: "mcq"|"short"|"numerical"|"long", prompt, options[], correctIndex, answer, tolerance, unit, modelAnswer, marks, examId, topicId, sourceFileId}`.
The import format is described in [QUESTION_SCHEMA.md](QUESTION_SCHEMA.md).

### `attempts`
| Field | Type | Notes |
|---|---|---|
| `testId` | string | |
| `date`, `finishedAt` | date, ISO timestamp | |
| `mode` | `"timed" \| "untimed"` | `timeLimitSec` is set when timed. |
| `durationSec` | number | |
| `answers` | `{qId, response, awarded, max}[]` | |
| `score`, `max`, `pct` | number | |
| `byExam` | `{ [examId]: {got, max} }` | Feeds the per-exam charts. |
| `byTopic` | `{ ["examId:topicId"]: {got, max} }` | Feeds the per-topic charts and rating suggestions. |
| `questions` | Question[] | A snapshot, so old attempts still make sense after the test is edited. |

### `skills`
| Field | Type | Notes |
|---|---|---|
| `name`, `subgroup` | string | `subgroup` is optional, e.g. "Drawing". |
| `sectionId` | string | References `sections`. |
| `order` | number | |
| `phase` | `"p1" \| "p2" \| "ongoing" \| "unset"` | |
| `levelOverride` | 1–5 \| null | Level set by you. `null` = suggested from landmarks. |
| `levelSet` | boolean | `false` until you confirm your real level (drives the "set your level" prompts). |
| `targetLevel` | 1–5 | |
| `levelDescriptions` | string[5] | What each level means for this skill. |
| `landmarks` | `{id, text, done, doneAt}[]` | Ordered checklist. |
| `actionNotes`, `goals` | string | "What to do next" notes and future goals. |
| `resources` | `{id, kind, title, url, notes}[]` | |
| `practice` | `{id, date, minutes, note}[]` | |
| `quickLog` | `{minutes, note}` | The one-tap log button (drawing skills: 120 min). |
| `dailyTargetMin` | number | Daily practice target. Shows a ring and streak (drawing skills: 120). 0 = none. |
| `evidence` | `{id, kind: "project"|"file"|"link", refId, url, note}[]` | |
| `module` | string | Links Uni Work skills to projects/exams with the same module name. |

**Suggested level** = 1 + round(4 × landmarks reached ÷ landmarks). **Effective level** = `levelOverride ?? suggested`.
Levels: 1 Beginner, 2 Developing, 3 Competent, 4 Proficient, 5 Advanced.

### `cards` (flashcards, added in v2)
| Field | Type | Notes |
|---|---|---|
| `front`, `back` | string | Question and answer. |
| `examId`, `topicId` \| `skillId` | string \| null | Which deck the card belongs to. |
| `due` | date | Next review date. |
| `interval` | number | Days until the next review. |
| `ease` | number | SM-2 ease factor (starts at 2.5, min 1.3). |
| `reps`, `lapses` | number | Successful reviews in a row; times forgotten. |
| `lastReviewed` | ISO \| null | `null` = new card. |
| `history` | `{date, g}[]` | Last 30 grades (1 Again, 2 Hard, 3 Good, 4 Easy). Feeds recall % and activity. |

Scheduling (`js/srs.js`): Again resets the card (due today, seen again this session); otherwise intervals grow
1 → 6 → interval × ease (Hard ×1.2, Easy ×ease×1.3). Up to 20 new cards a day.

### `sessions` (study/focus time, added in v2)
`{date, minutes, kind: "focus", refType: "project"|"skill"|"topic"|"none", refId, examId?, topicId?, label, mirrored?}`.
Focus-timer time on a project or skill is also written to that project's log / skill's practice log; those
session rows have `mirrored: true` so activity isn't counted twice.

### `plans` (revision plans, added in v2; `id` = exam id)
`{id, examId, settings: {end, perDay, minutes, skipWeekdays[]}, items: {id, date, topicId|null, kind: "learn"|"review"|"mock", minutes, done, doneAt}[]}`.
Built by `js/planner.js`: each day picks the topics with the highest weight ÷ (1 + sessions so far), weight
3 for Don't know / 2 Needs practice / 1 Confident, avoiding the same topic on consecutive days. A topic's
first session is Learn, later ones Review, and the last day is a Mock test. Rebuilding keeps finished
and past sessions.

### `sections`
`{id, key?, name, order, subgroups: string[]}`. Seeded with Code, Design, Uni Work, Machine Learning and
Computational Modelling, and Robotics.

### `meta` (key/value, keyPath `key`)
| Key | Value |
|---|---|
| `seeded` | Date the seed was loaded (or `"wiped"`). Prevents seeding again. |
| `schemaVersion` | `2`. Older data is upgraded on start-up (`migrate()` in `js/backup.js`). |
| `lastExport` | ISO timestamp of the last export. Drives the 14-day reminder. |
| `lists` | `{ projectTypes: string[], examTypes: string[] }` |
| `skillPacks` | Ids of the skill packs already applied in this browser (see below). |
| `projectPacks` | Ids of the project packs already applied in this browser (see below). |
| `examPacks` | Ids of the exam packs already applied in this browser (see below). |

## localStorage (per device, not in backups)
| Key | Value |
|---|---|
| `tracker-theme` | `"system" \| "light" \| "dark"` |
| `tracker-categoryFilter` | `"all" \| "uni" \| "work" \| "personal"` |
| `tracker-skillsTab` | Last selected skills section id. |
| `tracker-aiApiEnabled` | boolean. Off by default. |
| `tracker-apiKey` | Your Anthropic key, only if you enter one. |
| `tracker-aiModel` | Model id for direct mode. |
| `tracker-timer` | Running focus timer `{mode, minutes, target, endsAt, paused, remaining}`. |
| `tracker-hideGettingStarted` | boolean |

## Backup file
```json
{ "app": "tracker", "schemaVersion": 2, "exportedAt": "ISO", "stores": { "projects": [], "exams": [], "files": [], "tests": [], "attempts": [], "skills": [], "sections": [], "meta": [], "cards": [], "sessions": [], "plans": [] } }
```
Version 1 backups (no cards/sessions/plans) still import. In the backup, `files[].blob` is a base64 `data:` URL. Import checks `app`, `schemaVersion` and the store
names, then replaces all data. The API key and other localStorage settings are never exported.

## Seed
`seed.json` is loaded once, on the first visit (when `meta.seeded` is not set). It uses a compact format
(landmarks as plain strings, sections by `key`) that `applySeed` in `js/backup.js` expands into full records.

## Skill packs
Skills added after the first seed live in [`js/skill-packs.js`](../js/skill-packs.js), in the same compact format
plus `aliases`. On start-up (and after an import), `applySkillPacks` runs each pack whose id isn't in
`meta.skillPacks` yet:

- Missing sections are created (matched by `key`, then by name) and missing sub-groups are added.
  `renameSubgroups` renames a sub-group and moves its skills with it.
- `moveSkills` moves an existing skill (matched by name or alias) to another section and sub-group.
  Only `sectionId`, `subgroup` and `order` change, so its level, landmarks, logs and links stay. With
  `from`, the skill moves only if it is still in that section, so a skill placed elsewhere by hand stays put.
- A skill is added only if no skill in any section has the same name or one of its aliases
  (case, spaces, punctuation and "(…)" notes are ignored, but + and # are kept so C, C++ and C# stay different). Existing skills are never changed, apart from the moves in `moveSkills`.
- A tracker with no sections and no skills (after *Delete all data*) is left empty.
- `seed.json` already includes every pack, so a fresh start or *Reset to starting data* marks them all as done.

Every piece of software is its own skill (SolidWorks, Inventor, Fusion 360, Ansys, MATLAB, Simulink, Abaqus,
HyperMesh…), even when two tools do similar jobs.

| Pack | Adds |
|---|---|
| `2026-11-skills` | Renames Design → *CAD & Simulation* to *CAD design*. Adds Drawing; Ansys, Fusion 360, SolidWorks and Autodesk Inventor (if missing); a **Computational Modelling** section with Computational modelling, Python for engineering modelling, Jupyter Notebook, MATLAB, Simulink, Abaqus and Simcenter HyperMesh (Altair); and Machine learning maths, code and concepts. |
| `2026-11-robotics` | A **Robotics** section for entry-level robotics. Electronics: Electronics fundamentals, Sensors, KiCad (PCB design). Motors & movement: Motors & actuators, Robot kinematics, Control systems (PID). Embedded systems: Arduino, Embedded C/C++, Raspberry Pi. Robot software: ROS 2, OpenCV (computer vision). Build projects: Robot build projects. |
| `2026-11-c-and-product-design` | **C** (Code) and **Product design** (Design → Design process), so every folder in the Skills Obsidian vault has a matching skill. |
| `2026-11-design-tools` | **Moves Ansys (simulation)** from Design → CAD design to Computational Modelling → *Simulation software*, next to Abaqus and HyperMesh, keeping its progress. Adds **Siemens NX**, **Autodesk Alias** (Class-A surfacing) and **Blender (rendering)** (rendering and product placement) to Design → CAD design, and **Sketchbook (digital drawing)** (formerly Autodesk SketchBook) to Design → Drawing. (Since this pack, `2026-11-skills` adds a missing Ansys straight into Simulation software.) |
| `2026-12-rhino-concepts` | Adds **Rhino (free-form modelling)** (Rhinoceros 3D: NURBS surfaces, Grasshopper, export for making) to Design → CAD design, and **Concepts (vector sketching)** (the Concepts app) to Design → Drawing. |

The Skills Obsidian vault (`Documents/Skills` on the laptop) mirrors these sections, sub-groups and skills as folders, with one hub note per skill (`00 <Skill>.md`). Uni Work has no folders there: its notes stay in the Design Engineering vault.

## Project packs
Projects added after the first seed live in [`js/project-packs.js`](../js/project-packs.js), in the seed format
plus a `tasks` list of `{ name, due }`. On start-up (and after an import), `applyProjectPacks` runs each pack
whose id isn't in `meta.projectPacks` yet, after the skill packs:

- A project is added only if no project has the same title (compared like skill names). Existing projects,
  their tasks and progress are never changed.
- `addUntil` (YYYY-MM-DD): a tracker first opened after this date doesn't get the pack's projects, so a new
  device isn't filled with long-finished work. The pack is still marked as run.
- A tracker with no sections and no skills (after *Delete all data*) is left empty.
- Project packs are not in `seed.json`; they run straight after the first seed, like on any other visit.
- `merge: true` updates a project instead of skipping it: matched by title (or `match.titles`), or by `match.module` and
  `match.type` on a project that isn't submitted or done. Missing tasks are added by name, `appendDescription` goes below
  the description, and a not-started project becomes in progress. With no match, it is added.
- `retime` (on a pack) runs before its projects are added: every open project in `category`, outside `exceptModules`,
  due from `dueFrom` (default today) up to `deadline`, gets that deadline, and its unticked dated tasks are spread evenly over the
  `windows` (`[from, to]` date ranges, days from today on), keeping their order. Ticked tasks don't move.
- `moveTasks` (on a pack, `[{from, to, category}]`) moves unticked tasks due on `from` to `to`, in open projects of that category.
- `update: true` changes an existing project only, and never adds one: `deadline`; `taskEdits` (`[{name, newName, due, done}]`,
  matched by the old or new name, so it is safe to run twice; a ticked task keeps its date); `replaceText`
  (`{description: [[old, new]]}`).

| Pack | Adds |
|---|---|
| `2026-12-studio-projects` | Uni projects due 15 Dec 2026 (Studio Practice): **Bus stop**, **Column** and **Flat-pack spray-paint booth**, each with dated tasks; and **Engineering design idea: finish my concepts** (Engineering Design, due 3 Dec 2026). Added until 31 Dec 2026. |
| `2026-12-engineering-design-plan` | Merges an Engineering Design plan: *do the maths* and *make my CAD model* into **Engineering design idea: finish my concepts** (3 Dec), and the team steps and design-spec items into **Engineering Design Assessment (project report)** (15 Dec). Added until 31 Dec 2026. |
| `2026-12-exam-timetable` | From the exam timetable: **January exams revision** is due Thu 14 Jan, its *check your exam rooms* task is ticked, *EMS430U mock exam B* moves to Wed 13 Jan, and the exam-week task covers 11–14 Jan. Unticked uni tasks due Thu 14 Jan (Materials exam day) move to Fri 15 Jan. Added until 14 Jan 2027. |
| `2026-12-january-plan` | Moves every open uni project due before 22 Jan 2027 to **Fri 22 Jan**, except Engineering Design (report due 15 Dec), and spreads its unticked tasks over 16–20 Dec and 14–21 Jan, around the exams. Adds **Redesigning packaging to enhance grip** (Studio Practice, 22 Jan) and **January exams revision (EMS412U + EMS430U)**: weekly focus from 21 Dec, every vault Python exercise and Further Practice set, the vault tests and materials mocks, and the practice sets and mock exams on the site. Added until 13 Jan 2027. |

## Exam packs
Exam details added after the first seed live in [`js/exam-packs.js`](../js/exam-packs.js). `applyExamPacks` runs
after the project packs, once per pack (`meta.examPacks`). An exam is matched by title (or `match.titles`), or by
`match.module` and `match.type` on an exam that is still TBC or dated within two weeks of the pack's date. A match
is filled in, never replaced:

- the title changes only when it was matched by title, so an exam you renamed keeps its name;
- the date is set only while it is still TBC;
- `formatNotes` and `syllabus` are filled in, or appended below your own text (text in `match.placeholders` is replaced);
- topics are added only if no topic has the same name, so existing topics and ratings stay.

With no match the exam is added. `addUntil` skips the pack on a tracker first opened after that date.

Per exam, a pack can also give:
- `topicNotes` (`{topic name: Markdown}`): fills a topic's notes only while they are empty. Links may use `obsidian://`
  (the Markdown renderer allows `https://` and `obsidian://` links), to open the uni vault.
- `plan` (`{settings, items: [date, topic name | null, kind, minutes][]}`): writes the exam's revision plan. Finished and
  past sessions of an existing plan stay; its future unfinished sessions are replaced by the pack's sessions from today on.
- `tests` (`[{title, timeLimitMin, description?}]`): adds empty practice tests linked to the exam, unless a test with the same
  title exists. Their questions are added later.
- `setDate: true`: replaces the date even when it is already firm (for a date that turned out wrong).
- `time`, `durationMin`, `room`, `seat`: set when given.
- `replaceText` (`{formatNotes: [[old, new]]}`): swaps outdated text for the new text; if the old text isn't there (you edited
  it), the new text goes first. Skipped when the new text is already there.
- `updateOnly: true`: never adds the exam when nothing matches.

| Pack | Does |
|---|---|
| `2026-12-ems412u-final` | Turns the seed's *In-person QM+ maths quiz* into **EMS412U final exam (Assessment 2, 60%)** on 12 Jan 2027: format and rules, what each lecturer said to revise, what the formula sheet covers, and 18 topics (calculus, linear algebra, statics, Python, typing maths in QMPlus). |
| `2026-12-january-exams` | Adds **EMS430U Materials final exam (60%)** on Wed 13 Jan 2027 (corrected to Thu 14 Jan by `2026-12-exam-timetable`) (format, syllabus, 12 topics). For both January exams: topic notes linking to the uni vault, a joint day-by-day revision plan from 21 Dec (rest days 25 Dec and 1 Jan, mock exams 8–11 Jan), and empty practice tests and mock exams to fill in later. |
| `2026-12-exam-timetable` | From the official exam timetable (15 Dec): **EMS412U** Tue 12 Jan 2027, 14:30–16:30, seat 15; **EMS430U** moves to **Thu 14 Jan 2027**, 14:30–16:30, seat 22. Both in the ITL Building Ground Floor Lab (Informatics Teaching Labs, Mile End). Updates the format notes, and re-spreads the EMS430U revision plan: Mon 11 Jan is left for EMS412U, one session the evening after it, and mock B plus a review on Wed 13 Jan. Never adds an exam. |

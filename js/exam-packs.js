// Exam packs: exam details added to an existing tracker, the same way skill and project packs work.
// Each pack runs once per browser (meta.examPacks records which have run).
//
// An exam is matched by its title (or one of `match.titles`), or failing that by `match.module` and
// `match.type` on an exam that is still TBC or dated within two weeks of the pack's date. A matched exam is updated, never replaced:
// - the title becomes the pack's title only when it was matched by title (a renamed exam keeps its name);
// - the date is set only while the exam's date is still TBC;
// - formatNotes and syllabus are filled in, or appended below what is already there
//   (text listed in `match.placeholders` is replaced);
// - topics are added if no topic with the same name exists; existing topics and ratings stay.
// With no match, the exam is added. `addUntil` skips the pack on a tracker first opened after that date.
//
// Also per exam: `topicNotes` ({topic name: Markdown}) fills a topic's notes only while they are empty;
// `plan` ({settings, items: [date, topic name | null, kind, minutes]}) writes the exam's revision plan,
// keeping finished and past sessions of an existing plan and replacing its future unfinished ones;
// `tests` ([{title, timeLimitMin, description}]) adds empty practice tests linked to the exam, by title.
//
// Updates for an exam that already has a firm date: `setDate: true` replaces the date anyway;
// `time`, `durationMin`, `room` and `seat` are set when given; `replaceText` ({formatNotes: [[old, new]]})
// swaps old text for new, or puts the new text first when the old text isn't there (edited by you);
// `updateOnly: true` never adds the exam when nothing matches.

// Links into the uni vault (Obsidian, vault "Design Engineering"). Paths are under "Uni Content/".
const VAULT = 'obsidian://open?vault=Design%20Engineering&file=';
const vaultPath = (p) => ('Uni Content/' + p).split('/').map((seg) => encodeURIComponent(seg).replace(/\(/g, '%28').replace(/\)/g, '%29')).join('/');
const link = (p) => `- [${p.split('/').pop()}](${VAULT}${vaultPath(p)})`;
const notes = (paths, extra = '') => `**Notes in your uni vault**\n${paths.map(link).join('\n')}${extra ? `\n\n${extra}` : ''}`;
const M412 = '10 Weekly Packs/1 EMS412U Maths, Statics and Python/';
const M430 = '10 Weekly Packs/2 EMS430U Materials/';
const MT = '10 Weekly Packs/4 Mixed Tests/';

const T412 = {
  fn: 'Calculus: functions (definition, types, properties)',
  dt: 'Calculus: differentiation techniques',
  pd: 'Calculus: partial differentiation and applications',
  ts: 'Calculus: Taylor and Maclaurin series',
  it: 'Calculus: integration techniques (indefinite and definite)',
  di: 'Calculus: double integration and applications',
  md: 'Linear algebra: matrix operations and determinants',
  ai: 'Linear algebra: adjoint and inverse matrix',
  ls: 'Linear algebra: solving systems of linear equations',
  ev: 'Linear algebra: eigenvalues and eigenvectors',
  re: 'Statics: support reaction forces and moments',
  ud: 'Statics: uniformly distributed loads',
  fd: 'Statics: internal force and moment diagrams',
  sm: 'Statics: second moment of area',
  bs: 'Statics: maximum bending stress',
  bd: 'Statics: beam deflection',
  py: 'Python: predict the output of code snippets',
  ty: 'Typing maths into QMPlus (mock test)',
};
const T430 = {
  m1: 'W1: materials classes, bonding and crystal structure',
  m2: 'W2: crystallography and imperfections',
  m3: 'W2: stress, strain and basic mechanical properties',
  m4: 'W3: dislocations and strengthening',
  m5: 'W3: phase diagrams and the lever rule',
  m6: 'W4: ceramics',
  m7: 'W5: thermal properties and turbine blades',
  m8: 'W6: mechanical failure (fracture, fatigue, creep)',
  m9: 'W8: polymer structures',
  m10: 'W9: polymer crystallinity, diffusion and mechanical behaviour',
  m11: 'W10: polymer synthesis, degradation and processing',
  m12: 'W11: total hip replacement materials and design',
};
const plan = (topics, rows) => rows.map(([date, key, kind, minutes = 60]) => [date, key ? topics[key] : null, kind, minutes]);

export const EXAM_PACKS = [
  {
    id: '2026-12-ems412u-final',
    addUntil: '2027-01-12',
    exams: [
      {
        match: {
          titles: ['In-person QM+ maths quiz'],
          module: 'Computational and Mathematical Modelling',
          type: 'In-person quiz',
          placeholders: ['January 2027, exact date TBC.'],
        },
        title: 'EMS412U final exam (Assessment 2, 60%)',
        module: 'Computational and Mathematical Modelling',
        category: 'uni',
        type: 'In-person quiz',
        date: { date: '2027-01-12', tbc: false, approxMonth: null },
        formatNotes: [
          'Assessment 2, worth 60% of the module. In person on campus, in a PC room, through QMPlus. Due 12 Jan 2027.',
          '2 hours. Morning or afternoon cohort: check your personal exam timetable for your room, slot and assigned seat.',
          '9 questions with parts, answer all. Marks: calculus 25%, linear algebra 35%, Python 10%, statics 30%.',
          'Multiple-choice and free-response questions (typing symbolic expressions and/or numbers into QMPlus).',
          'Semi-open book: the formula sheet is provided online in QMPlus. Not allowed: your own computer, phone or handouts, Google or other websites, AI, or the QM+ slides.',
          'Allowed: your own calculator. White A4 paper is provided for working.',
          'Bags and phones (switched off) go at the front of the room. The invigilators give a 4-digit PIN to open the questions.',
          'Before the day: log in to QM+, open the exam portal and read its instructions. Do the mock test to practise typing maths in QMPlus.',
        ].join('\n'),
        syllabus: [
          'Calculus (Dr Rehan Shah), like problem sheets Weeks 1–4: functions (definition, types, properties); differentiation techniques, partial differentiation and applications; Taylor and Maclaurin series; integration techniques, indefinite, definite and double integrals, and applications.',
          'Linear algebra, like problem sheets Weeks 10–12: matrix operations and determinants; adjoint and inverse; solving systems of linear equations; eigenvalues and eigenvectors.',
          'Statics (Dr Wei Tan), like the weekly tutorial sheets: support reactions and moments; uniformly distributed loads; internal force and moment diagrams; second moment of area; maximum bending stress; beam deflection.',
          'Python: read code and predict its output, from the IT classes Weeks 1–12. Multiple choice; no code to write.',
          'How to revise: the worked examples in the lecture notes, the whiteboard problems from live sessions, tutorial sheets, online quizzes, practice and mock tests. Redo every question you got wrong.',
          'The formula sheet gives: derivative and partial-derivative definitions, stationary points, Taylor and Maclaurin series (eˣ, 1/(1−x), ln(1+x), sin, cos), standard derivatives and integrals, t-substitutions, product, quotient and chain rules, integration by parts; resultants, moments, supports, equilibrium, distributed loads, the cut method, stress and strain, first and second moment of area, parallel-axis theorem, I for a rectangle, circle and triangle, σ = M·y/I, slope and deflection by integrating M/EI; matrix multiplication, determinants, adjoint and inverse, Gauss and Gauss–Jordan elimination, det(λI − A) = 0.',
          'Not on the sheet: Python, and how to set up a double integral.',
        ].join('\n'),
        topics: [
          'Calculus: functions (definition, types, properties)',
          'Calculus: differentiation techniques',
          'Calculus: partial differentiation and applications',
          'Calculus: Taylor and Maclaurin series',
          'Calculus: integration techniques (indefinite and definite)',
          'Calculus: double integration and applications',
          'Linear algebra: matrix operations and determinants',
          'Linear algebra: adjoint and inverse matrix',
          'Linear algebra: solving systems of linear equations',
          'Linear algebra: eigenvalues and eigenvectors',
          'Statics: support reaction forces and moments',
          'Statics: uniformly distributed loads',
          'Statics: internal force and moment diagrams',
          'Statics: second moment of area',
          'Statics: maximum bending stress',
          'Statics: beam deflection',
          'Python: predict the output of code snippets',
          'Typing maths into QMPlus (mock test)',
        ],
      },
    ],
  },

  {
    id: '2026-12-january-exams',
    addUntil: '2027-01-13',
    exams: [
      {
        match: { titles: ['In-person QM+ maths quiz'], module: 'Computational and Mathematical Modelling', type: 'In-person quiz' },
        title: 'EMS412U final exam (Assessment 2, 60%)',
        module: 'Computational and Mathematical Modelling',
        category: 'uni',
        type: 'In-person quiz',
        date: { date: '2027-01-12', tbc: false, approxMonth: null },
        topics: Object.values(T412),
        topicNotes: {
          [T412.fn]: notes([M412 + 'Maths/W01 Maths Pack — Functions and Basic Differentiation', M412 + 'Whiteboard Notes/EMS412U Whiteboard Notes — Index', MT + 'Weekly Mixed Tests W1-W5'], "Practise: *EMS412U practice: calculus* on this site, and the vault's mixed tests."),
          [T412.dt]: notes([M412 + 'Maths/W01 Maths Pack — Functions and Basic Differentiation', M412 + 'Maths/W02 Maths Pack — Differentiation Techniques and Partial Derivatives', M412 + 'Maths/W02 Maths Pack — Solutions and Marking', MT + 'Weekly Mixed Tests W1-W5'], "Practise: *EMS412U practice: calculus*."),
          [T412.pd]: notes([M412 + 'Maths/W02 Maths Pack — Differentiation Techniques and Partial Derivatives', M412 + 'Maths/W02 Maths Pack — Solutions and Marking', MT + 'Weekly Mixed Tests W1-W5'], "Practise: *EMS412U practice: calculus*."),
          [T412.ts]: notes([M412 + 'Maths/W03 Maths Pack — Series and Integration', M412 + 'Maths/W03 Maths Pack — Solutions and Marking', MT + 'Cumulative Test Weeks 1-5'], "Practise: *EMS412U practice: calculus*."),
          [T412.it]: notes([M412 + 'Maths/W03 Maths Pack — Series and Integration', M412 + 'Maths/W03 Maths Pack — Solutions and Marking', M412 + 'Maths/W04 Maths Pack — Substitution and Double Integrals', M412 + 'Maths/W04 Maths Pack — Solutions and Marking', MT + 'Cumulative Test Weeks 1-5'], "Practise: *EMS412U practice: calculus*."),
          [T412.di]: notes([M412 + 'Maths/W04 Maths Pack — Substitution and Double Integrals', M412 + 'Maths/W04 Maths Pack — Solutions and Marking', MT + 'Cumulative Test Weeks 1-5'], "Double integrals aren't on the formula sheet: know how to set them up. Practise: *EMS412U practice: calculus*."),
          [T412.md]: notes([M412 + 'Maths/W10 Maths Pack — Matrices and Determinants', M412 + 'Maths/W10 Maths Pack — Solutions and Marking', MT + 'Weekly Mixed Tests W9-W12'], "Practise: *EMS412U practice: linear algebra*."),
          [T412.ai]: notes([M412 + 'Maths/W11 Maths Pack — Inverse Matrices and Linear Equations', M412 + 'Maths/W11 Maths Pack — Solutions and Marking', M412 + 'Further Practice/FP2 — Matrices and Linear Systems by Loops', MT + 'Weekly Mixed Tests W9-W12'], "Practise: *EMS412U practice: linear algebra*."),
          [T412.ls]: notes([M412 + 'Maths/W11 Maths Pack — Inverse Matrices and Linear Equations', M412 + 'Maths/W11 Maths Pack — Solutions and Marking', M412 + 'Further Practice/FP2 — Matrices and Linear Systems by Loops', MT + 'Weekly Mixed Tests W9-W12'], "Practise: *EMS412U practice: linear algebra*."),
          [T412.ev]: notes([M412 + 'Maths/W12 Maths Pack — Eigenvalues and Eigenvectors', M412 + 'Maths/W12 Maths Pack — Solutions and Marking', MT + 'Weekly Mixed Tests W9-W12'], "Practise: *EMS412U practice: linear algebra*."),
          [T412.re]: notes([M412 + 'Statics/W05 Statics Pack — Forces, Moments and Equilibrium', M412 + 'Statics/W05 Statics Pack — Solutions and Marking', M412 + 'Further Practice/FP3 — Statics Solvers for Forces, Moments and Equilibrium', MT + 'Cumulative Test Weeks 1-5'], "Practise: *EMS412U practice: statics*."),
          [T412.ud]: notes([M412 + 'Statics/W05 Statics Pack — Forces, Moments and Equilibrium', M412 + 'Statics/W06 Statics Pack — Internal Forces and Moment Diagrams', M412 + 'Further Practice/FP3 — Statics Solvers for Forces, Moments and Equilibrium'], "Practise: *EMS412U practice: statics*."),
          [T412.fd]: notes([M412 + 'Statics/W06 Statics Pack — Internal Forces and Moment Diagrams', M412 + 'Statics/W06 Statics Pack — Solutions and Marking', M412 + 'Further Practice/FP4 — Beam Solvers for Reactions, Shear, Moment, Stress and Deflection', MT + 'Weekly Mixed Tests W6-W8'], "Practise: *EMS412U practice: statics*."),
          [T412.sm]: notes([M412 + 'Statics/W08 Statics Pack — Second Moment of Area, Stress and Strain', M412 + 'Statics/W08 Statics Pack — Solutions and Marking', M412 + 'Further Practice/FP4 — Beam Solvers for Reactions, Shear, Moment, Stress and Deflection', MT + 'Weekly Mixed Tests W6-W8'], "Practise: *EMS412U practice: statics*."),
          [T412.bs]: notes([M412 + 'Statics/W08 Statics Pack — Second Moment of Area, Stress and Strain', M412 + 'Statics/W09 Statics Pack — Bending Stress and Beam Deflection', M412 + 'Statics/W09 Statics Pack — Solutions and Marking', M412 + 'Further Practice/FP4 — Beam Solvers for Reactions, Shear, Moment, Stress and Deflection', MT + 'Weekly Mixed Tests W6-W8'], "Practise: *EMS412U practice: statics*."),
          [T412.bd]: notes([M412 + 'Statics/W09 Statics Pack — Bending Stress and Beam Deflection', M412 + 'Statics/W09 Statics Pack — Solutions and Marking', M412 + 'Further Practice/FP4 — Beam Solvers for Reactions, Shear, Moment, Stress and Deflection', MT + 'Weekly Mixed Tests W9-W12'], "Practise: *EMS412U practice: statics*."),
          [T412.py]: notes([M412 + 'Python Notebooks/Core Python — The Absolute Basics', M412 + 'Python Notebooks/EMS412U Python W01 Exercises 01-10 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W02 Exercises 11-20 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W03 Exercises 21-30 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W04 Exercises 31-40 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W05 Exercises 41-50 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W06 Exercises 51-60 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W08 Exercises 61-70 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W09 Exercises 71-78 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W10 Exercises 79-86 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W11 Exercises 87-94 (Read in Obsidian)', M412 + 'Python Notebooks/EMS412U Python W12 Exercises 95-102 (Read in Obsidian)', M412 + 'Python Exam/EMS412U Python Practice Test — Weeks 9-12', M412 + 'Further Practice/00 Further Practice Hub'], "Practise: the vault's Further Practice FP1–FP7 and the Python Practice Test (Weeks 9–12)."),
          [T412.ty]: notes([M412 + 'Further Practice/FP7 — Mixed Mock Test (assessment format)', '7 Assessments and Revision/Mock Assessment EMS412U (unofficial)', '7 Assessments and Revision/Revision Map EMS412U'], "Practise typing answers the way QMPlus wants them, in the mock test on QMPlus."),
        },
        plan: {
          settings: { end: '2027-01-12', perDay: 2, minutes: 60, skipWeekdays: [] },
          items: plan(T412, [
          ["2026-12-21", "fn", "learn"],
          ["2026-12-21", "dt", "learn"],
          ["2026-12-22", "pd", "learn"],
          ["2026-12-22", "dt", "review"],
          ["2026-12-23", "ts", "learn"],
          ["2026-12-23", "fn", "review"],
          ["2026-12-24", "pd", "review"],
          ["2026-12-26", "ts", "review"],
          ["2026-12-27", "it", "learn"],
          ["2026-12-27", "py", "learn"],
          ["2026-12-28", "it", "review"],
          ["2026-12-28", "re", "learn"],
          ["2026-12-29", "di", "learn"],
          ["2026-12-29", "ud", "learn"],
          ["2026-12-30", "fd", "learn"],
          ["2026-12-30", "di", "review"],
          ["2026-12-31", "sm", "learn"],
          ["2026-12-31", "re", "review"],
          ["2027-01-02", "bs", "learn"],
          ["2027-01-02", "fd", "review"],
          ["2027-01-03", "bd", "learn"],
          ["2027-01-03", "sm", "review"],
          ["2027-01-03", "py", "review"],
          ["2027-01-04", "md", "learn"],
          ["2027-01-04", "bs", "review"],
          ["2027-01-05", "ai", "learn"],
          ["2027-01-05", "bd", "review"],
          ["2027-01-06", "ls", "learn"],
          ["2027-01-06", "md", "review"],
          ["2027-01-07", "ev", "learn"],
          ["2027-01-07", "ai", "review"],
          ["2027-01-08", null, "mock", 120],
          ["2027-01-09", "ls", "review"],
          ["2027-01-09", "ev", "review"],
          ["2027-01-10", null, "mock", 120],
          ["2027-01-10", "py", "review"],
          ["2027-01-11", "ty", "review", 30],
          ["2027-01-11", "it", "review"],
          ["2027-01-11", "fd", "review"],
          ]),
        },
        tests: [
          { title: 'EMS412U practice: calculus', timeLimitMin: 90 },
          { title: 'EMS412U practice: linear algebra', timeLimitMin: 75 },
          { title: 'EMS412U practice: statics', timeLimitMin: 90 },
          { title: 'EMS412U mock exam A', timeLimitMin: 120 },
          { title: 'EMS412U mock exam B', timeLimitMin: 120 },
          { title: 'EMS412U mock exam C', timeLimitMin: 120 },
        ],
      },
      {
        match: { titles: ['EMS430U final exam', 'Materials Engineering exam'], module: 'Materials Engineering', type: 'Exam' },
        title: 'EMS430U Materials final exam (60%)',
        module: 'Materials Engineering',
        category: 'uni',
        type: 'Exam',
        date: { date: '2027-01-13', tbc: false, approxMonth: null },
        formatNotes: [
          'Examination, 60% of the module (the mid-term on 5 Nov was the other 40%). Wed 13 Jan 2027, from the Module Schedule page: check the time and room on your exam timetable.',
          'In person, computer based on QMplus, 2 hours. All weeks. "Format similar to the mid-term."',
          "The lecturer's example final paper: 13 questions from Dr Gupta's part (Weeks 1–8), 5 marks each, 12 multiple choice and one short written answer (2–4 sentences). About half are short calculations: cold work, planar density, lever rule, Hall–Petch, thermal stress, Miller indices, Griffith. A full paper adds about 6 questions from Dr Chowdhury's part (polymers, total hip replacement).",
          'Multi-answer questions in the mid-term gave partial credit with a penalty per wrong tick, never below 0.',
          'The mid-term was open book with printed notes only (no electronic notes, no AI, no other websites). Check on QMplus whether the final allows the same, and print your lookup sheets if it does.',
          'Some questions need a constant (for example α for aluminium) looked up from your notes.',
        ].join('\n'),
        syllabus: [
          'Weeks 1–6 (Dr Gupta): materials classes and bonding; crystal structures; crystallography, Miller indices, linear and planar density; imperfections; stress, strain and mechanical properties; dislocations and strengthening (cold work, Hall–Petch); phase diagrams and the lever rule; ceramics; thermal properties and turbine blades; mechanical failure (fracture, Griffith, fatigue, creep as a definition).',
          'Weeks 8–11: polymer structures; crystallinity, diffusion and mechanical behaviour; synthesis, degradation and processing; total hip replacement materials and design.',
          'From the topic coverage document: the lecture slides are the core; Callister chapters 5 and 10 are out.',
          'How to revise: the weekly notes, lookup sheets and MCQ practice in your uni vault, the vault mocks, and the practice sets and mock exams on this site.',
        ].join('\n'),
        topics: Object.values(T430),
        topicNotes: {
          [T430.m1]: notes([M430 + 'Weekly Notes/EMS430U W01 — Materials, Length Scales and Crystal Structure', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W1 — Materials, Bonding and Crystal Structure', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Mid-term Lookup Sheet W1-3', M430 + 'Mid-term Term/Mid-term Revision/EMS430U MCQ Practice W1-3'], "Practise: *EMS430U practice: weeks 1–3* on this site, and the vault's Mocks 01–03."),
          [T430.m2]: notes([M430 + 'Weekly Notes/EMS430U W02 — Crystallography, Imperfections and Basic Mechanics', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Crystal Geometry Guide — Cells, Planes and Directions', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W2 — Crystallography, Defects and Mechanical Properties', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Mid-term Lookup Sheet W1-3'], "Practise: *EMS430U practice: weeks 1–3*."),
          [T430.m3]: notes([M430 + 'Weekly Notes/EMS430U W02 — Crystallography, Imperfections and Basic Mechanics', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W2 — Crystallography, Defects and Mechanical Properties', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Equation and Units Sheet W1-5'], "Practise: *EMS430U practice: weeks 1–3*."),
          [T430.m4]: notes([M430 + 'Weekly Notes/EMS430U W03 — Dislocations, Strengthening and Phase Diagrams', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W3 — Dislocations, Strengthening and Phase Diagrams', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Equation and Units Sheet W1-5'], "Practise: *EMS430U practice: weeks 1–3*."),
          [T430.m5]: notes([M430 + 'Weekly Notes/EMS430U W03 — Dislocations, Strengthening and Phase Diagrams', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Phase Diagram Reading Guide', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W3 — Dislocations, Strengthening and Phase Diagrams'], "Practise: *EMS430U practice: weeks 1–3*."),
          [T430.m6]: notes([M430 + 'Weekly Notes/EMS430U W04 — Ceramics Structure, Properties and Applications', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W4 — Ceramics', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Mid-term Lookup Sheet W4-6', M430 + 'Mid-term Term/Mid-term Revision/EMS430U MCQ Practice W4-6'], "Practise: *EMS430U practice: weeks 4–6*, and the vault's Mocks 04–07."),
          [T430.m7]: notes([M430 + 'Weekly Notes/EMS430U W05 — Thermal Properties and Turbine Blades (Example 1)', M430 + 'Mid-term Term/Mid Term Summary/EMS430U Summary W5 — Thermal Properties and Turbine Blades', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Mid-term Lookup Sheet W4-6'], "Practise: *EMS430U practice: weeks 4–6*."),
          [T430.m8]: notes([M430 + 'Weekly Notes/EMS430U W06 — Mechanical Failure of Materials', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Mid-term Lookup Sheet W4-6', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Example Exam 1 — Question Map and Checks'], "Practise: *EMS430U practice: weeks 4–6*."),
          [T430.m9]: notes([M430 + 'Weekly Notes/EMS430U W08 — Polymer Structures', M430 + 'Mid-term Term/Mid-term Revision/EMS430U Example Exam 1 — Question Map and Checks'], "Practise: *EMS430U practice: weeks 8–11*."),
          [T430.m10]: notes([M430 + 'Weekly Notes/EMS430U W09 — Polymer Crystallinity, Diffusion and Mechanical Behaviour'], "Practise: *EMS430U practice: weeks 8–11*."),
          [T430.m11]: notes([M430 + 'Weekly Notes/EMS430U W10 — Polymer Synthesis, Degradation and Processing'], "Practise: *EMS430U practice: weeks 8–11*."),
          [T430.m12]: notes([M430 + 'Weekly Notes/EMS430U W11 — Total Hip Replacement, Materials and Design'], "Practise: *EMS430U practice: weeks 8–11*."),
        },
        plan: {
          settings: { end: '2027-01-13', perDay: 1, minutes: 60, skipWeekdays: [] },
          items: plan(T430, [
          ["2026-12-21", "m1", "learn"],
          ["2026-12-22", "m2", "learn"],
          ["2026-12-23", "m3", "learn"],
          ["2026-12-24", "m4", "learn"],
          ["2026-12-26", "m5", "learn"],
          ["2026-12-26", "m1", "review"],
          ["2026-12-27", "m2", "review"],
          ["2026-12-28", "m6", "learn"],
          ["2026-12-29", "m7", "learn"],
          ["2026-12-30", "m8", "learn"],
          ["2026-12-31", "m5", "review"],
          ["2027-01-02", "m6", "review"],
          ["2027-01-02", "m3", "review"],
          ["2027-01-03", "m7", "review"],
          ["2027-01-03", "m4", "review"],
          ["2027-01-04", "m9", "learn"],
          ["2027-01-05", "m10", "learn"],
          ["2027-01-06", "m11", "learn"],
          ["2027-01-07", "m12", "learn"],
          ["2027-01-08", "m8", "review"],
          ["2027-01-09", null, "mock", 120],
          ["2027-01-10", "m9", "review"],
          ["2027-01-10", "m11", "review"],
          ["2027-01-11", null, "mock", 120],
          ["2027-01-12", "m10", "review"],
          ["2027-01-12", "m12", "review"],
          ]),
        },
        tests: [
          { title: 'EMS430U practice: weeks 1–3', timeLimitMin: 45 },
          { title: 'EMS430U practice: weeks 4–6', timeLimitMin: 40 },
          { title: 'EMS430U practice: weeks 8–11', timeLimitMin: 45 },
          { title: 'EMS430U mock exam A', timeLimitMin: 120 },
          { title: 'EMS430U mock exam B', timeLimitMin: 120 },
        ],
      },
    ],
  },

  {
    // From the official exam timetable (15 Dec): both exams at 14:30 in the ITL ground-floor lab.
    // EMS430U is Thu 14 Jan, not Wed 13 Jan as the Module Schedule page said, so its plan moves too.
    id: '2026-12-exam-timetable',
    addUntil: '2027-01-14',
    exams: [
      {
        updateOnly: true,
        match: { titles: ['EMS412U final exam (Assessment 2, 60%)', 'In-person QM+ maths quiz'], module: 'Computational and Mathematical Modelling', type: 'In-person quiz' },
        title: 'EMS412U final exam (Assessment 2, 60%)',
        date: { date: '2027-01-12', tbc: false, approxMonth: null },
        setDate: true,
        time: '14:30',
        durationMin: 120,
        room: 'ITL Building Ground Floor Lab, Informatics Teaching Labs, Mile End Campus',
        seat: '15',
        replaceText: {
          formatNotes: [[
            '2 hours. Morning or afternoon cohort: check your personal exam timetable for your room, slot and assigned seat.',
            'Tue 12 Jan 2027, 14:30–16:30 (2 hours), from your exam timetable. Room: ITL Building Ground Floor Lab, Informatics Teaching Labs, Mile End Campus. Seat 15.',
          ]],
        },
      },
      {
        updateOnly: true,
        match: { titles: ['EMS430U Materials final exam (60%)', 'EMS430U final exam', 'Materials Engineering exam'], module: 'Materials Engineering', type: 'Exam' },
        title: 'EMS430U Materials final exam (60%)',
        date: { date: '2027-01-14', tbc: false, approxMonth: null },
        setDate: true,
        time: '14:30',
        durationMin: 120,
        room: 'ITL Building Ground Floor Lab, Informatics Teaching Labs, Mile End Campus',
        seat: '22',
        replaceText: {
          formatNotes: [[
            'Wed 13 Jan 2027, from the Module Schedule page: check the time and room on your exam timetable.',
            'Thu 14 Jan 2027, 14:30–16:30, from your exam timetable (the Module Schedule page said Wed 13 Jan). Room: ITL Building Ground Floor Lab, Informatics Teaching Labs, Mile End Campus. Seat 22.',
          ]],
        },
        // Same plan as before up to 10 Jan. Mon 11 Jan is left for EMS412U, the evening after it is light,
        // and Wed 13 Jan (now free) gets mock B and the last review.
        plan: {
          settings: { end: '2027-01-14', perDay: 1, minutes: 60, skipWeekdays: [] },
          items: plan(T430, [
          ["2026-12-21", "m1", "learn"],
          ["2026-12-22", "m2", "learn"],
          ["2026-12-23", "m3", "learn"],
          ["2026-12-24", "m4", "learn"],
          ["2026-12-26", "m5", "learn"],
          ["2026-12-26", "m1", "review"],
          ["2026-12-27", "m2", "review"],
          ["2026-12-28", "m6", "learn"],
          ["2026-12-29", "m7", "learn"],
          ["2026-12-30", "m8", "learn"],
          ["2026-12-31", "m5", "review"],
          ["2027-01-02", "m6", "review"],
          ["2027-01-02", "m3", "review"],
          ["2027-01-03", "m7", "review"],
          ["2027-01-03", "m4", "review"],
          ["2027-01-04", "m9", "learn"],
          ["2027-01-05", "m10", "learn"],
          ["2027-01-06", "m11", "learn"],
          ["2027-01-07", "m12", "learn"],
          ["2027-01-08", "m8", "review"],
          ["2027-01-09", null, "mock", 120],
          ["2027-01-10", "m9", "review"],
          ["2027-01-10", "m11", "review"],
          ["2027-01-12", "m12", "review"],
          ["2027-01-13", null, "mock", 120],
          ["2027-01-13", "m10", "review"],
          ]),
        },
      },
    ],
  },
];

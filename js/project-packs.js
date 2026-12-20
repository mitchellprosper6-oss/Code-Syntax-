// Project packs: projects added to an existing tracker, the same way skill packs add skills.
// Each pack runs once per browser (meta.projectPacks records which have run). A project is only
// added if no project with the same title exists, so existing projects and their progress are
// never touched. `addUntil` stops a pack adding its projects to a tracker first opened after that
// date (the pack is still marked as run), so a new device doesn't get long-finished work.
//
// Projects use the same compact format as seed.json; each task is { name, due } (YYYY-MM-DD).
//
// `merge: true` updates a project instead: it is matched by title (or `match.titles`), or by
// `match.module` and `match.type` on a project that isn't submitted or done. Missing tasks are added
// (matched by name), `appendDescription` goes below the existing description, and a not-started
// project becomes in progress. Nothing else changes. With no match, the project is added.
//
// `retime` (on a pack) moves deadlines before the pack's projects are added: every open project in
// `category`, outside `exceptModules`, due from `dueFrom` (default today) up to `deadline`, gets that deadline, and its
// unticked dated tasks are spread over the `windows` ([from, to] date ranges), in their old order.
//
// `moveTasks` (on a pack, [{from, to, category}]) moves unticked tasks due on `from` to `to`.
// `update: true` on an entry changes an existing project only (see updateProject in js/backup.js).

export const PROJECT_PACKS = [
  {
    id: '2026-12-studio-projects',
    addUntil: '2026-12-31',
    projects: [
      {
        title: 'Bus stop',
        module: 'Studio Practice', category: 'uni', type: 'Coursework', status: 'in-progress',
        deadline: { date: '2026-12-15', tbc: false, approxMonth: null },
        description:
          'A bus stop built from bottle caps: front pillars that block the wall, and a central pillar carrying the dome I like. ' +
          'Circular caps first, then square pieces that fix together but still make the dome. ' +
          'The circles leave holes between them, so find a way to cover the gaps between the columns.',
        tasks: [
          { name: 'Buy more bottle lids', due: '2026-12-02' },
          { name: 'Make the dome shape with the circular lids', due: '2026-12-04' },
          { name: 'Change the shape to squares that fix together and still form the dome', due: '2026-12-07' },
          { name: 'Find a way to cover the holes between the circular caps', due: '2026-12-08' },
          { name: 'CAD: front pillars that block the wall', due: '2026-12-09' },
          { name: 'CAD: central pillar with the dome', due: '2026-12-10' },
          { name: 'Physical model with the circular bottle caps', due: '2026-12-12' },
          { name: 'Physical model with squares (maybe)', due: '2026-12-14' },
        ],
      },
      {
        title: 'Column',
        module: 'Studio Practice', category: 'uni', type: 'Coursework', status: 'in-progress',
        deadline: { date: '2026-12-15', tbc: false, approxMonth: null },
        description:
          "What I have is good. Following Ben's advice: simplify the language and keep the circular form. " +
          'The dowels represent family, with their heights varied to show it. Keep it simple. ' +
          'Idea A: I am the pillar, falling, held up by six rods (one per person, each rod set by that person’s height). ' +
          'Idea B: the same six rods hold up a purple orchid flower, which is me. ' +
          'Make 4–5 iterations, then choose 1 or 2 to build as physical models.',
        tasks: [
          { name: "Apply Ben's advice: simplify the language, keep the circular form", due: '2026-12-02' },
          { name: 'Decide how the dowels show family (vary the heights)', due: '2026-12-03' },
          { name: 'Iteration 1: falling pillar (me) held up by six rods', due: '2026-12-05' },
          { name: 'Iteration 2: six rods holding up a purple orchid (me)', due: '2026-12-07' },
          { name: 'Iterations 3 and 4', due: '2026-12-09' },
          { name: 'Iteration 5 (if useful)', due: '2026-12-10' },
          { name: 'Choose 1 or 2 iterations to build', due: '2026-12-10' },
          { name: 'Build the physical model(s)', due: '2026-12-14' },
        ],
      },
      {
        title: 'Flat-pack spray-paint booth',
        module: 'Studio Practice', category: 'uni', type: 'Coursework', status: 'in-progress',
        deadline: { date: '2026-12-15', tbc: false, approxMonth: null },
        description:
          'A spray-paint booth that packs flat and collapses easily. Simplify the concept. ' +
          'The four-rod spinning base would not have worked, so use one central rod. ' +
          'Keep the rods the same, but replace the separate parts with one foldable piece of card around the frame. ' +
          'The bottom-rung overlap works; extend it towards the other end for a stronger bond. ' +
          'The connectors from the vertical rods to the base need work.',
        tasks: [
          { name: 'Simplify the concept', due: '2026-12-02' },
          { name: 'Spinning base: one central rod instead of four', due: '2026-12-04' },
          { name: 'Check whether the triangle roof can double as the door', due: '2026-12-05' },
          { name: 'One foldable card wrap around the frame instead of separate parts (rods stay the same)', due: '2026-12-08' },
          { name: 'Bottom rungs: extend the overlap towards the other end for a stronger bond', due: '2026-12-09' },
          { name: 'Fix the connectors between the vertical rods and the base', due: '2026-12-10' },
          { name: 'Physical model', due: '2026-12-14' },
        ],
      },
      {
        title: 'Engineering design idea: finish my concepts',
        module: 'Engineering Design', category: 'uni', type: 'Coursework', status: 'in-progress',
        deadline: { date: '2026-12-03', tbc: false, approxMonth: null },
        description: 'Two days to finish my engineering design idea and the concepts I developed.',
        tasks: [
          { name: 'Finish developing my concepts', due: '2026-12-02' },
          { name: 'Final check: concepts complete and presentable', due: '2026-12-03' },
        ],
      },
    ],
  },

  {
    id: '2026-12-engineering-design-plan',
    addUntil: '2026-12-31',
    projects: [
      {
        merge: true,
        title: 'Engineering design idea: finish my concepts',
        module: 'Engineering Design', category: 'uni', type: 'Coursework', status: 'in-progress',
        deadline: { date: '2026-12-03', tbc: false, approxMonth: null },
        appendDescription: 'Before handing anything to the team: do the maths on my design myself, then make my CAD model.',
        tasks: [
          { name: 'Do the maths on my design myself', due: '2026-12-02' },
          { name: 'Make my CAD model', due: '2026-12-03' },
        ],
      },
      {
        merge: true,
        match: { module: 'Engineering Design', type: 'Project report' },
        title: 'Engineering Design Assessment (project report)',
        module: 'Engineering Design', category: 'uni', type: 'Project report', status: 'in-progress',
        deadline: { date: '2026-12-15', tbc: false, approxMonth: null },
        appendDescription:
          'Plan (1 Dec): after my maths and CAD model, work out the problems I need help with and give them to my team, ' +
          'get their input, redesign, give teammates parts to design and help them, then make the final CAD design. ' +
          'The design spec for the team covers cost (depends on the material), manufacturing techniques (construction ×2) ' +
          'and the filter system. I do the maths on how it will be better, and we say what we would do with a higher budget ' +
          'to make it even better.',
        tasks: [
          { name: 'Work out the problems I need help with', due: '2026-12-04' },
          { name: 'Give my team members the problems I need to solve', due: '2026-12-04' },
          { name: "Get my team's input", due: '2026-12-05' },
          { name: 'Redesign', due: '2026-12-07' },
          { name: 'Give teammates parts to design, and help them', due: '2026-12-08' },
          { name: 'Design spec for the team: cost (depends on the material)', due: '2026-12-09' },
          { name: 'Design spec for the team: manufacturing techniques (construction ×2)', due: '2026-12-09' },
          { name: 'Design spec for the team: filter system', due: '2026-12-09' },
          { name: 'Do the maths on how it will be better (me)', due: '2026-12-10' },
          { name: 'Make the final CAD design', due: '2026-12-11' },
          { name: 'If we get a higher budget: what would make it even better', due: '2026-12-12' },
        ],
      },
    ],
  },

  {
    id: '2026-12-january-plan',
    addUntil: '2027-01-13',
    // Everything else moves to Fri 22 Jan, except Engineering Design (report due Tue 15 Dec) and the exams.
    // Unticked tasks go to the days around the exams: before revision starts, and after the last exam.
    retime: {
      deadline: '2027-01-22',
      dueFrom: '2026-12-09', // the day this was asked for: earlier deadlines (already past) stay as they are
      category: 'uni',
      exceptModules: ['Engineering Design'],
      windows: [['2026-12-16', '2026-12-20'], ['2027-01-14', '2027-01-21']],
    },
    projects: [
      {
        title: 'Redesigning packaging to enhance grip',
        module: 'Studio Practice', category: 'uni', type: 'Coursework', status: 'in-progress',
        deadline: { date: '2027-01-22', tbc: false, approxMonth: null },
        description:
          'Redesign the packaging of everyday essentials so it is easier to grip and open, ' +
          'to promote independence for people who are disabled, older or young.',
        tasks: [
          { name: 'Research everyday essentials whose packaging is hard to grip or open', due: '2026-12-16' },
          { name: 'Who struggles and why: disabled, older and young users (grip strength, hand size, dexterity)', due: '2026-12-17' },
          { name: 'Choose 2–3 products to redesign', due: '2026-12-18' },
          { name: 'Grip analysis: forces, hand sizes, textures and opening methods', due: '2026-12-19' },
          { name: 'Concept sketches for a better grip', due: '2026-12-20' },
          { name: 'Prototype the strongest concept', due: '2027-01-15' },
          { name: 'Test with users and refine', due: '2027-01-18' },
          { name: 'Final model and presentation board', due: '2027-01-21' },
        ],
      },
      {
        title: 'January exams revision (EMS412U + EMS430U)',
        module: 'EMS412U + EMS430U', category: 'uni', type: 'Personal project', status: 'not-started',
        deadline: { date: '2027-01-13', tbc: false, approxMonth: null },
        description:
          'A different focus each week from Mon 21 Dec. The daily sessions are in each exam\'s Revision plan, ' +
          'and each topic page links to its notes in the uni vault. Finish all the Python exercises, the vault tests, ' +
          'the practice sets and the mock exams before EMS412U (Tue 12 Jan) and EMS430U (Wed 13 Jan). ' +
          'Rest days: 25 Dec and 1 Jan.',
        tasks: [
          { name: 'Check your exam rooms, seats and times on your personal exam timetable', due: '2026-12-21' },
          { name: 'Week 1 focus (21–27 Dec): calculus (functions, differentiation, partial derivatives, series) · Materials weeks 1–3 · Python W01–W04', due: '2026-12-21' },
          { name: 'Python: Core Python + W01–W02 exercises (01–20)', due: '2026-12-22' },
          { name: 'Materials: MCQ Practice W1–3 (vault)', due: '2026-12-24' },
          { name: 'Python: W03–W04 exercises (21–40)', due: '2026-12-24' },
          { name: 'Cumulative Test Weeks 1–5 (vault)', due: '2026-12-27' },
          { name: 'Materials: Mocks 01–03, core (vault)', due: '2026-12-27' },
          { name: 'Practice set: calculus (on the site)', due: '2026-12-27' },
          { name: 'Practice set: Materials weeks 1–3 (on the site)', due: '2026-12-27' },
          { name: 'Week 2 focus (28 Dec – 3 Jan): integration and double integrals · all of statics · Materials weeks 4–6 · Python W05–W09, FP1, FP3, FP4', due: '2026-12-28' },
          { name: 'Python: W05–W06 exercises (41–60)', due: '2026-12-28' },
          { name: 'Python: FP1 functions, loops and numerical methods', due: '2026-12-29' },
          { name: 'Python: W08–W09 exercises (61–78)', due: '2026-12-30' },
          { name: 'Python: FP3 statics solvers', due: '2026-12-31' },
          { name: 'Materials: MCQ Practice W4–6 (vault)', due: '2026-12-31' },
          { name: 'Python: FP4 beam solvers', due: '2027-01-02' },
          { name: 'Weekly Mixed Tests W6–W8 (vault)', due: '2027-01-03' },
          { name: 'Materials: Mocks 04–07, core (vault)', due: '2027-01-03' },
          { name: 'Practice set: statics (on the site)', due: '2027-01-03' },
          { name: 'Practice set: Materials weeks 4–6 (on the site)', due: '2027-01-03' },
          { name: 'Week 3 focus (4–10 Jan): linear algebra · Materials weeks 8–11 · Python W10–W12, FP2, FP5–FP7 · first mock exams', due: '2027-01-04' },
          { name: 'Python: W10–W12 exercises (79–102)', due: '2027-01-04' },
          { name: 'Python: FP2 matrices and linear systems', due: '2027-01-05' },
          { name: 'Python: Practice Test Weeks 9–12 (60 min, timed)', due: '2027-01-06' },
          { name: 'Python: FP5 materials science calculators', due: '2027-01-06' },
          { name: 'Materials: the lecturer\'s Example Exam 1 on QMplus, timed, then check it with the vault question map', due: '2027-01-06' },
          { name: 'Python: FP6 advanced methods', due: '2027-01-07' },
          { name: 'Python: FP7 mixed mock test (timed)', due: '2027-01-07' },
          { name: 'Materials: Mocks 08–10, niche (vault)', due: '2027-01-07' },
          { name: 'Practice set: linear algebra (on the site)', due: '2027-01-07' },
          { name: 'Practice set: Materials weeks 8–11 (on the site)', due: '2027-01-07' },
          { name: 'Weekly Mixed Tests W9–W12 (vault)', due: '2027-01-08' },
          { name: 'Materials: the EMS430U weekly quizzes on QMplus (they count for engagement)', due: '2027-01-08' },
          { name: 'EMS430U: check on QMplus whether printed notes are allowed; if so, print the lookup and equation sheets', due: '2027-01-08' },
          { name: 'EMS412U mock exam A (2 h, timed)', due: '2027-01-08' },
          { name: 'EMS430U mock exam A (2 h, timed)', due: '2027-01-09' },
          { name: 'EMS412U mock exam B (2 h, timed)', due: '2027-01-10' },
          { name: 'Exam week (11–13 Jan): mocks, the formula sheet, weakest topics, typing maths in QMPlus, EMS430U lookup sheets', due: '2027-01-11' },
          { name: 'EMS430U mock exam B (2 h, timed)', due: '2027-01-11' },
          { name: 'EMS412U mock exam C (2 h, timed, if there\'s time)', due: '2027-01-11' },
        ],
      },
    ],
  },

  {
    // The exam timetable (15 Dec): EMS412U Tue 12 Jan 14:30, EMS430U Thu 14 Jan 14:30 (not Wed 13 Jan).
    id: '2026-12-exam-timetable',
    addUntil: '2027-01-14',
    // Nothing else on Materials exam day: unticked uni tasks due Thu 14 Jan move to Fri 15 Jan.
    moveTasks: [{ from: '2027-01-14', to: '2027-01-15', category: 'uni' }],
    projects: [
      {
        update: true,
        title: 'January exams revision (EMS412U + EMS430U)',
        deadline: { date: '2027-01-14', tbc: false, approxMonth: null },
        replaceText: { description: [['EMS430U (Wed 13 Jan)', 'EMS430U (Thu 14 Jan)']] },
        taskEdits: [
          { name: 'Check your exam rooms, seats and times on your personal exam timetable', done: true },
          {
            name: 'Exam week (11–13 Jan): mocks, the formula sheet, weakest topics, typing maths in QMPlus, EMS430U lookup sheets',
            newName: 'Exam week (11–14 Jan): mocks, the formula sheet, weakest topics, typing maths in QMPlus, EMS430U lookup sheets',
          },
          { name: 'EMS430U mock exam B (2 h, timed)', due: '2027-01-13' },
        ],
      },
    ],
  },

  {
    // Personal project (20 Dec): the Sahara Village idea combined with the desert greenhouse.
    // Vault: Skills/Ideas/Architecture/Sahara Village/. No addUntil: it has no deadline, so new trackers get it too.
    id: '2026-12-sahara-village',
    projects: [
      {
        title: 'Sahara Village + Desert Greenhouse',
        module: 'Personal', category: 'personal', type: 'Personal project', status: 'not-started',
        deadline: { date: null, tbc: true, approxMonth: null },
        description:
          'Cheap desert architecture for Saharan villages, learnt from the people who lived there first: the Garamantes, ' +
          "Ghadames, the M'Zab ksour, Djenné and Nubian builders. Earth walls thick enough to hold the day's heat until night, " +
          'timber-free Nubian vaults, a compact shaded plan, careful water, and an annual maintenance day. ' +
          'It also tackles the expanding desert (the Sahara grew about 10% from 1920 to 2013) with sand fences, a green belt, ' +
          'farmer-managed tree regrowth and zaï pits, and combines with the Solar Core desert greenhouse in two tiers: ' +
          'a cheap village greenhouse everywhere, and a full plant only on a coast with a buyer for the food. ' +
          'Notes, sources and four Python scripts are in the vault: Ideas › Architecture › Sahara Village.',
        tasks: [
          { name: 'Pick a candidate region and gather its climate data (temperatures, rain, winds, dust storms)', due: null },
          { name: 'Sketch three precedent towns (e.g. Ghadames, a M\'Zab ksar, Djenné)', due: null },
          { name: 'Write the climate brief and design targets (note 01)', due: null },
          { name: 'Run the four Practice scripts with the site\'s numbers; choose the wall thickness', due: null },
          { name: 'Soil and test-brick trial: adobe against CSEB at 3% and 5% cement', due: null },
          { name: 'Sketch the house module (3.0 m vaulted rooms) and the village block plan', due: null },
          { name: 'Desert-defence plan: sand fences, green belt, zaï fields, tree regrowth (FMNR)', due: null },
          { name: 'Village greenhouse concept, linked to the Solar Core Greenhouse (note 09)', due: null },
          { name: 'CAD model of the vaulted room, the house and the block (Rhino or SolidWorks)', due: null },
          { name: 'Thermal check of the wall and vault (Python, then Ansys transient)', due: null },
          { name: 'Blender render of the village in a real desert photograph', due: null },
          { name: 'Cost and maintenance plan, then the portfolio write-up', due: null },
        ],
      },
    ],
  },
];

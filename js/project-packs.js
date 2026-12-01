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
];

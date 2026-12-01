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
];

// Skill packs: sets of skills added to an existing tracker after it was first seeded.
// Each pack runs once per browser (meta.skillPacks records which have run). A skill is only
// added if no skill with the same name (or one of its aliases) exists in any section, so
// existing skills, levels, landmarks and practice logs are never touched.
// `moveSkills` moves an existing skill to another section or sub-group. Only its section and
// sub-group change; its level, landmarks, logs and everything else stay as they are.
// `finalLandmarks` sets the last landmark of an existing skill (renaming a matching one, keeping its tick).
//
// Skills use the same compact format as seed.json, plus `aliases` for name matching.
// Every piece of software is its own skill, even when two tools do similar jobs.

const QMUL_MATLAB = {
  kind: 'Link',
  title: 'Get MATLAB & Simulink free through Queen Mary',
  url: 'https://www.qmul.ac.uk/its/its-tools-for-staff-and-students/software-directory/free-and-discounted-software/matlab/',
  notes: 'Campus-wide licence: MATLAB, Simulink and add-ons on your own devices, plus MathWorks self-paced online training.',
};

export const SKILL_PACKS = [
  {
    id: '2026-11-skills',
    // Sub-groups renamed in this pack: [section key, old name, new name].
    renameSubgroups: [['design', 'CAD & Simulation', 'CAD design']],
    // Sections the pack needs. Missing ones are created; missing sub-groups are added.
    sections: [
      { key: 'design', name: 'Design', subgroups: ['CAD design', 'Drawing', 'Design process'] },
      { key: 'modelling', name: 'Computational Modelling', subgroups: ['Methods', 'Coding tools', 'Simulation software'] },
      { key: 'ml', name: 'Machine Learning', subgroups: [] },
    ],
    skills: [
      // ---------- Design ----------
      { name: 'Drawing', aliases: ['Drawing practice', 'Daily drawing'], section: 'design', subgroup: 'Drawing', phase: 'ongoing',
        quickLogMinutes: 120, quickLogNote: 'Drawing session', dailyTargetMin: 120, landmarks: [
        'Line control and confident mark-making', 'Basic shapes, proportion and measuring by eye', '1-, 2- and 3-point perspective',
        'Light, shadow and tone to show form', 'Observational drawing from life (objects, people, places)',
        '30-day sketchbook streak', 'Finished portfolio piece'] },

      // Ansys is added straight into Computational Modelling (pack 2026-11-design-tools moved it there).
      { name: 'Ansys (simulation)', aliases: ['Ansys', 'Ansys Mechanical', 'Ansys Workbench'], section: 'modelling', subgroup: 'Simulation software', phase: 'unset', landmarks: [
        'Geometry import and clean-up', 'Meshing and mesh quality', 'Static structural FEA with loads and supports',
        'Interpret results and check against hand calculations', 'Modal or thermal analysis', 'CFD basics (Fluent)'] },
      { name: 'Fusion 360', aliases: ['Autodesk Fusion', 'Autodesk Fusion 360', 'Fusion'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Parametric sketches and bodies', 'Components and joints', 'Drawings', 'Rendering', 'CAM or 3D-print a part',
        'Simulation or generative design study'] },
      { name: 'SolidWorks', aliases: ['Solid Works', 'SOLIDWORKS'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Sketches and features (extrude, revolve, fillet)', 'Part from a dimensioned drawing', 'Assembly with mates',
        '2D drawing to BS 8888', 'Configurations and design tables', 'CSWA certification'] },
      { name: 'Autodesk Inventor', aliases: ['Inventor'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Sketches and parts', 'Assemblies with constraints', 'Drawings', 'iParts / iLogic parametrics', 'Stress analysis basics',
        'Autodesk certification (optional)'] },

      // ---------- Computational Modelling ----------
      { name: 'Computational modelling', aliases: ['Computational modeling', 'Engineering modelling'], section: 'modelling', subgroup: 'Methods', phase: 'unset', landmarks: [
        'Turn a physical problem into equations (assumptions, variables, units)',
        'Numerical methods: root finding, interpolation, numerical integration',
        'Solve ODEs numerically (Euler, Runge–Kutta)', 'Model a real system (e.g. spring–mass–damper, heat transfer)',
        'Validate against hand calculations or data, plus a sensitivity analysis',
        'Mesh convergence and error: know when a result can be trusted', 'Written modelling report for my portfolio'] },

      { name: 'Python for engineering modelling', aliases: ['Python for computational modelling', 'Python for engineering modeling', 'Python modelling', 'Python / MATLAB'],
        section: 'modelling', subgroup: 'Coding tools', phase: 'p1',
        resources: [{ kind: 'Link', title: 'SciPy documentation', url: 'https://docs.scipy.org/doc/scipy/', notes: 'Optimisation, integration, ODE solvers, curve fitting.' }],
        landmarks: [
        'NumPy arrays and vectorised maths', 'Clear plots with Matplotlib (labels, units, legends)',
        'Solve equations and linear systems (numpy.linalg, scipy.optimize)', 'Numerical integration and ODEs (scipy.integrate.solve_ivp)',
        'Fit models to data (curve_fit, regression)', 'Model a real engineering system end to end (e.g. beam deflection, heat transfer)',
        'Validated, documented modelling project on GitHub'] },
      { name: 'Jupyter Notebook', aliases: ['Python - Jupyter Notebook', 'Python Jupyter Notebook', 'Jupyter', 'JupyterHub', 'Jupyter notebooks'],
        section: 'modelling', subgroup: 'Coding tools', phase: 'p1',
        resources: [{ kind: 'Link', title: 'Project Jupyter', url: 'https://jupyter.org/', notes: 'Official site and documentation.' }],
        landmarks: [
        'Create, run and restart notebooks; cells and kernels', 'Markdown cells, headings and LaTeX equations', 'Inline plots and tables',
        'Structure a notebook as a clear technical report', 'Parameter sweeps and interactive widgets (ipywidgets)',
        'Version and share notebooks (Git, GitHub, export to HTML/PDF)', 'Polished, reproducible notebook for coursework'] },
      { name: 'MATLAB', aliases: [], section: 'modelling', subgroup: 'Coding tools', phase: 'unset', resources: [QMUL_MATLAB], landmarks: [
        'MATLAB Onramp: variables, vectors and matrices', 'Scripts, functions and live scripts', 'Plotting and visualising results',
        'Solve linear systems and equations', 'ODE solvers (ode45) and numerical integration', 'Import, process and fit data',
        'Model an engineering system and write it up', 'MathWorks certification (optional)'] },

      { name: 'Simulink', aliases: ['MATLAB Simulink'], section: 'modelling', subgroup: 'Simulation software', phase: 'unset', resources: [QMUL_MATLAB], landmarks: [
        'Simulink Onramp: blocks, signals and scopes', 'Model a first-order system (e.g. RC circuit, tank level)',
        'Transfer function and state-space blocks', 'Mass–spring–damper with a PID control loop',
        'Subsystems, parameters from MATLAB and parameter sweeps', 'Simscape or Stateflow basics', 'Full system model with a written report'] },
      { name: 'Abaqus', aliases: ['Abaqus Learning Edition', 'SIMULIA Abaqus'], section: 'modelling', subgroup: 'Simulation software', phase: 'unset',
        resources: [{ kind: 'Link', title: 'Abaqus Learning Edition (free)', url: 'https://www.3ds.com/edu/education/students/solutions/abaqus-le',
          notes: 'Free from Dassault Systèmes (SIMULIA). Windows only, models up to 1,000 nodes. Sign in with a free 3DEXPERIENCE ID.' }],
        landmarks: [
        'Install the Learning Edition and run a tutorial model', 'Parts, materials and sections', 'Assembly, steps, loads and boundary conditions',
        'Meshing and element choice', 'Static stress analysis checked against hand calculations',
        'Contact, nonlinear material or Explicit (dynamic) analysis', 'Mesh convergence study and report'] },
      { name: 'Simcenter HyperMesh (Altair)', aliases: ['HyperMesh', 'Altair HyperMesh', 'OptiStruct', 'Altair Student Edition'],
        section: 'modelling', subgroup: 'Simulation software', phase: 'unset',
        resources: [{ kind: 'Link', title: 'Altair / Simcenter Student Edition (free)',
          url: 'https://www.siemens.com/en-gb/company/academic-future-workforce/engineering-student-resources/engineering-student-software/altair-student-edition/',
          notes: 'Free with your uni email: Simcenter HyperMesh with the OptiStruct, Radioss and MotionSolve solvers, Simcenter Inspire and more.' }],
        landmarks: [
        'Install the Student Edition and learn the interface', 'Geometry clean-up and midsurfacing', '2D shell and 3D tetra meshing with quality checks',
        'Loads, constraints and materials for an OptiStruct run', 'Linear static analysis and results in HyperView',
        'Topology optimisation with OptiStruct', 'Full pre-process → solve → report workflow'] },

      // ---------- Machine Learning ----------
      { name: 'Machine learning maths', aliases: ['ML maths', 'Machine learning mathematics', 'Maths for machine learning'], section: 'ml', phase: 'p1', landmarks: [
        'Vectors and matrices', 'Derivatives, partial derivatives, chain rule', 'Probability and statistics', 'Gradient descent by hand',
        'Derive linear regression', 'Advanced ML maths (Phase 2)'] },
      { name: 'Machine learning code', aliases: ['Machine learning coding', 'ML coding', 'ML code'], section: 'ml', phase: 'p1', landmarks: [
        'Linear regression from scratch in NumPy', 'scikit-learn pipeline', 'Train/test split and metrics', 'Classification project',
        'Neural network basics (PyTorch)', 'End-to-end project write-up'] },
      { name: 'Machine learning concepts', aliases: ['ML concepts', 'Machine learning theory'], section: 'ml', phase: 'p1', landmarks: [
        'Supervised, unsupervised and reinforcement learning', 'Training, validation and test data; overfitting and underfitting',
        'Bias–variance trade-off and regularisation', 'Evaluation metrics and cross-validation',
        'Core algorithms: linear and logistic regression, decision trees, k-NN, k-means',
        'Neural networks and backpropagation (intuition)', 'Deep learning architectures: CNNs, RNNs, transformers',
        'Data quality, bias and responsible AI'] },
    ],
  },

  {
    id: '2026-11-robotics',
    // Entry-level robotics: the electronics, motors, movement and embedded coding side.
    // CAD, design and the maths (matrices) are already covered in Design and Machine Learning.
    sections: [
      { key: 'robotics', name: 'Robotics', subgroups: ['Electronics', 'Motors & movement', 'Embedded systems', 'Robot software', 'Build projects'] },
    ],
    skills: [
      // ---------- Electronics ----------
      { name: 'Electronics fundamentals', aliases: ['Electronics', 'Basic electronics'], section: 'robotics', subgroup: 'Electronics', phase: 'unset',
        resources: [{ kind: 'Book', title: 'All About Circuits textbook (free)', url: 'https://www.allaboutcircuits.com/textbook/', notes: 'DC, AC and semiconductor chapters.' }],
        landmarks: [
        "Voltage, current, resistance and Ohm's law", 'Series and parallel circuits, voltage dividers', 'Use a multimeter (volts, amps, continuity)',
        'Build circuits on a breadboard', 'Components: resistors, capacitors, diodes, LEDs, transistors (MOSFETs)',
        'Read schematics and datasheets', 'Power: regulators, batteries and LiPo safety', 'Solder a kit and debug it'] },
      { name: 'Sensors', aliases: ['Robot sensors', 'Sensors and actuators'], section: 'robotics', subgroup: 'Electronics', phase: 'unset', landmarks: [
        'Digital vs analogue inputs; pull-up and pull-down resistors', 'Buttons, limit switches and debouncing', 'Distance sensors: ultrasonic and IR',
        'Line sensors for a line follower', 'Rotary encoders for speed and position', 'IMU: accelerometer and gyroscope',
        'Filter noisy readings (moving average, complementary filter)', 'Calibrate a sensor and log its data'] },
      { name: 'KiCad (PCB design)', aliases: ['KiCad', 'PCB design'], section: 'robotics', subgroup: 'Electronics', phase: 'unset',
        resources: [{ kind: 'Link', title: 'KiCad documentation', url: 'https://docs.kicad.org/', notes: 'Official docs and Getting Started guide.' }],
        landmarks: [
        'Draw a schematic with symbols', 'Assign footprints', 'Lay out and route a two-layer PCB', 'Design rule check (DRC) and 3D view',
        'Export Gerbers and order a board', 'Assemble, solder and test your own PCB'] },

      // ---------- Motors & movement ----------
      { name: 'Motors & actuators', aliases: ['Motors', 'Actuators', 'Motors and actuators'], section: 'robotics', subgroup: 'Motors & movement', phase: 'unset', landmarks: [
        'DC motors: torque, speed and current', 'Drive a motor with an H-bridge driver (e.g. TB6612, L298N)', 'PWM speed and direction control',
        'Servo motors: position control', 'Stepper motors with a driver (e.g. A4988)', 'Gearing: choose a motor for a load',
        'Closed-loop speed or position control with an encoder'] },
      { name: 'Robot kinematics', aliases: ['Kinematics', 'Robot motion'], section: 'robotics', subgroup: 'Motors & movement', phase: 'unset',
        resources: [{ kind: 'Book', title: 'Modern Robotics (Lynch & Park, free online)', url: 'http://hades.mech.northwestern.edu/index.php/Modern_Robotics', notes: 'Free book, videos and code from Northwestern University.' }],
        landmarks: [
        'Coordinate frames and rotation matrices', 'Homogeneous transforms', 'Forward kinematics of a 2-link arm', 'Inverse kinematics of a 2-link arm',
        'Denavit–Hartenberg (DH) parameters', 'Differential-drive kinematics and odometry', 'Velocity kinematics and the Jacobian (basics)'] },
      { name: 'Control systems (PID)', aliases: ['PID control', 'Control systems', 'PID'], section: 'robotics', subgroup: 'Motors & movement', phase: 'unset', landmarks: [
        'Open-loop vs closed-loop control', 'What P, I and D each do', 'Tune a PID loop for motor speed', 'PID position control (e.g. servo or arm joint)',
        'Line follower with PID steering', 'Model and tune a controller in Simulink first', 'Self-balancing robot (IMU + PID)'] },

      // ---------- Embedded systems ----------
      { name: 'Arduino', aliases: ['Arduino IDE'], section: 'robotics', subgroup: 'Embedded systems', phase: 'unset',
        resources: [{ kind: 'Link', title: 'Arduino documentation', url: 'https://docs.arduino.cc/', notes: 'Language reference, tutorials and board guides.' }],
        landmarks: [
        'Set up the IDE and upload Blink', 'digitalRead / digitalWrite with buttons and LEDs', 'analogRead and the serial monitor for debugging',
        'PWM with analogWrite', 'Use libraries (servo, sensors, displays)', 'Non-blocking code with millis()',
        'Hardware interrupts', 'Finished Arduino project with code on GitHub'] },
      { name: 'Embedded C/C++', aliases: ['Embedded systems', 'Embedded programming', 'Embedded C', 'Embedded systems coding'], section: 'robotics', subgroup: 'Embedded systems', phase: 'unset', landmarks: [
        'C/C++ on a microcontroller: memory limits, types and volatile', 'Bit manipulation and registers', 'GPIO without the Arduino library',
        'Timers, PWM and interrupts (ISRs)', 'Communication: UART, I2C and SPI', 'State machines for robot behaviour',
        'PlatformIO and a second board (ESP32 or STM32)', 'Debug with a logic analyser or debugger'] },
      { name: 'Raspberry Pi', aliases: ['Raspberry Pi (Linux)'], section: 'robotics', subgroup: 'Embedded systems', phase: 'unset',
        resources: [{ kind: 'Link', title: 'Raspberry Pi documentation', url: 'https://www.raspberrypi.com/documentation/', notes: 'Setup, Linux, GPIO and camera.' }],
        landmarks: [
        'Set up the OS and connect over SSH', 'Linux command-line basics', 'GPIO in Python (gpiozero)', 'Talk to an Arduino over serial',
        'Camera module and image capture', 'Run a program at start-up', 'Pi as the "brain" of a robot'] },

      // ---------- Robot software ----------
      { name: 'ROS 2', aliases: ['ROS', 'Robot Operating System'], section: 'robotics', subgroup: 'Robot software', phase: 'unset',
        resources: [{ kind: 'Link', title: 'ROS 2 documentation', url: 'https://docs.ros.org/', notes: 'Official install guides and beginner tutorials.' }],
        landmarks: [
        'Install ROS 2 (Ubuntu or WSL) and run the demos', 'Nodes, topics and messages', 'Write a publisher and subscriber in Python',
        'Services, parameters and launch files', 'Describe a robot with URDF and view it in RViz', 'Simulate a robot in Gazebo',
        'Control a real robot through ROS 2'] },
      { name: 'OpenCV (computer vision)', aliases: ['OpenCV', 'Computer vision'], section: 'robotics', subgroup: 'Robot software', phase: 'unset',
        resources: [{ kind: 'Link', title: 'OpenCV documentation', url: 'https://docs.opencv.org/', notes: 'Python tutorials (OpenCV-Python).' }],
        landmarks: [
        'Read, display and save images and video', 'Colour spaces and thresholding', 'Filtering and edge detection', 'Contours: find and track an object',
        'Camera calibration', 'ArUco markers for position', 'Vision guiding a robot'] },

      // ---------- Build projects ----------
      { name: 'Robot build projects', aliases: ['Robotics projects', 'Robot projects'], section: 'robotics', subgroup: 'Build projects', phase: 'unset', landmarks: [
        'Line-following robot', 'Obstacle-avoiding robot', '2- or 3-DOF servo arm (CAD + kinematics)', 'Self-balancing robot',
        'Remote-controlled robot (Bluetooth or Wi-Fi)', 'ROS 2 mobile robot', 'Portfolio write-up with video'] },
    ],
  },

  {
    id: '2026-11-c-and-product-design',
    // Skills that match notes already in the Skills vault (Code/C and Design/Design process/Product design).
    sections: [
      { key: 'code', name: 'Code', subgroups: [] },
      { key: 'design', name: 'Design', subgroups: ['CAD design', 'Drawing', 'Design process'] },
    ],
    skills: [
      { name: 'C', aliases: ['C programming', 'C language'], section: 'code', phase: 'p2', landmarks: [
        'Compile with warnings on (clang/gcc -Wall -Wextra) and understand the build steps', 'Types, sizes and representation',
        'Functions and the header/source split', 'Build with a Makefile', 'Pointers and pass-by-reference', 'Arrays and strings (char arrays)',
        'Dynamic memory (malloc/free) with no leaks', 'Data structures with manual memory (linked list, BST)', 'Multi-file C project on GitHub'] },
      { name: 'Product design', aliases: ['Product design process', 'Industrial design'], section: 'design', subgroup: 'Design process', phase: 'unset', landmarks: [
        'First principles of product design', 'Research and problem framing', 'Ideation and concept selection (decision matrix)',
        'Prototype, test and validate', 'Aesthetics, form language and CMF', 'Ergonomics and human factors',
        'Materials, manufacturing and DFMA', 'Cost, value, lifecycle and sustainability', 'Case study of a classic product'] },
    ],
  },

  {
    id: '2026-11-design-tools',
    // Ansys is simulation software, so it moves from Design → CAD design to Computational Modelling →
    // Simulation software, next to Abaqus and HyperMesh. New Design tools: Siemens NX, Autodesk Alias
    // (Class-A surfacing) and Blender (rendering and product placement) in CAD design, and Sketchbook
    // (digital drawing; formerly Autodesk SketchBook) in Drawing. Matches the Skills vault.
    sections: [
      { key: 'design', name: 'Design', subgroups: ['CAD design', 'Drawing', 'Design process'] },
      { key: 'modelling', name: 'Computational Modelling', subgroups: ['Methods', 'Coding tools', 'Simulation software'] },
    ],
    // Moved only if the skill is still in the `from` section, so a skill placed elsewhere by hand stays put.
    moveSkills: [
      { name: 'Ansys (simulation)', aliases: ['Ansys', 'Ansys Mechanical', 'Ansys Workbench'], from: 'design', section: 'modelling', subgroup: 'Simulation software' },
    ],
    skills: [
      { name: 'Siemens NX', aliases: ['NX', 'NX CAD', 'Unigraphics', 'Unigraphics NX'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Sketches, constraints and features in NX Modeling', 'Part from a dimensioned drawing',
        'Assembly with constraints, and top-down design with WAVE links', 'Drawing to BS 8888 in NX Drafting',
        'Synchronous technology: edit imported geometry', 'Expressions and part families',
        'Simulation or CAM in NX (Simcenter 3D or NX CAM)'] },
      { name: 'Autodesk Alias', aliases: ['Alias', 'Alias AutoStudio', 'Alias Surface', 'Alias Concept'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Interface, construction planes and NURBS curves (degree, spans, CVs)', 'Curves from a sketch, checked with curvature combs', 'Surfaces: rail, square, skin and boundary', 'Surface continuity (G0–G3) and highlight checks', 'Class-A surfacing of a consumer product shell', 'Hand-off to engineering CAD (STEP) and to rendering', 'Portfolio Class-A model to industry standard'] },
      { name: 'Blender (rendering)', aliases: ['Blender', 'Blender 3D'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Bring CAD models into Blender: export, scale, units and shading clean-up', 'Physically based materials: metals, plastics, glass and rubber', 'Studio lighting with HDRIs and area lights', 'Cycles rendering: samples, denoising and colour management', 'Camera and composition for product shots', 'Product placement: put a product into a real photo or scene', 'Portfolio render set and turntable animation'] },
      { name: 'Sketchbook (digital drawing)', aliases: ['Sketchbook', 'Autodesk SketchBook', 'SketchBook Pro'], section: 'design', subgroup: 'Drawing', phase: 'unset',
        quickLogMinutes: 60, quickLogNote: 'Digital sketching session', landmarks: [
        'Set up: stylus pressure, brushes, layers and blend modes', 'Perspective guides, ellipse and ruler tools', 'Clean line work with varied line weight', 'Marker-style tone, shadow and reflections', 'Material rendering: plastic, metal, glass and rubber', 'Digital ideation sheet', 'Product presentation board'] },
    ],
  },
  {
    id: '2026-12-rhino-concepts',
    // Rhino: free-form NURBS modelling (Rhinoceros 3D, with Grasshopper) in Design → CAD design, next to Alias.
    // Concepts: the vector sketching app (iPad, Windows, Android) in Design → Drawing, next to Sketchbook.
    sections: [
      { key: 'design', name: 'Design', subgroups: ['CAD design', 'Drawing', 'Design process'] },
    ],
    skills: [
      { name: 'Rhino (free-form modelling)', aliases: ['Rhino', 'Rhinoceros', 'Rhinoceros 3D', 'Rhino 3D'], section: 'design', subgroup: 'CAD design', phase: 'unset', landmarks: [
        'Interface, viewports, units and object snaps', 'NURBS curves and surfaces: degree, control points, loft, sweep and network surfaces', 'Closed polysurfaces: Booleans, fillets and watertight solids', 'Surface quality checks (zebra, curvature) and G1/G2 blends', 'Free-form product modelled from your own sketches', 'Grasshopper basics: a parametric form or pattern', 'Export for making and engineering: STEP to CAD, STL to print, Make2D/DXF to laser cut'] },
      { name: 'Concepts (vector sketching)', aliases: ['Concepts', 'Concepts app'], section: 'design', subgroup: 'Drawing', phase: 'unset',
        quickLogMinutes: 60, quickLogNote: 'Concepts sketching session', landmarks: [
        'Set up: canvas, pens, pressure and layers', 'Vector strokes: select, move, slice and resize lines without redrawing', 'Perspective and isometric grids, and shape guides', 'Precision mode: units, measurements and scaled drawings', 'Ideation sheet on the infinite canvas', 'Annotated concept with callouts, or an exploded view', 'Export to SVG or DXF for laser cutting or CAD, and PDF for boards'] },
    ],
  },
  {
    id: '2026-12-certificates',
    // A certificate as the final landmark of every CAD, Computational Modelling and Code skill, marked free or paid.
    // Where no certificate exists (Blender, Jupyter) or it needs industry experience (NAFEMS), the proof that stands
    // in for one. An existing certification landmark (SolidWorks, Inventor, MATLAB) is renamed and moved to the end,
    // keeping its ticked state. Vault: Skills/00 Certificates.md.
    sections: [],
    skills: [],
    finalLandmarks: [
      // ---------- CAD design ----------
      { name: 'SolidWorks', aliases: ['Solidworks', 'SOLIDWORKS'], replace: 'certif|CSWA', text: 'Certificate: CSWA, then CSWP (paid; your university may offer free student exams)',
        resource: { kind: 'Link', title: 'SOLIDWORKS CSWA certification', url: 'https://www.solidworks.com/certifications/cswa-design-associate', notes: 'Certified SOLIDWORKS Associate: 180 min, 165/240 to pass. The CSWP follows. Students: see solidworks.com/educertification.' } },
      { name: 'Autodesk Inventor', aliases: ['Inventor'], replace: 'certif', text: 'Certificate: Autodesk Certified Professional in Inventor for Mechanical Design (paid)',
        resource: { kind: 'Link', title: 'Autodesk Certified Professional: Inventor for Mechanical Design', url: 'https://www.autodesk.com/certification/all-certifications/inventor-mechanical-design-professional', notes: 'Professional-level Autodesk exam (US$200 at the time of checking).' } },
      { name: 'Fusion 360', aliases: ['Fusion', 'Autodesk Fusion', 'Autodesk Fusion 360'], text: 'Certificate: Autodesk Certified Associate in CAD for Mechanical Design (paid)',
        resource: { kind: 'Link', title: 'Autodesk Certified Associate: CAD for Mechanical Design', url: 'https://www.autodesk.com/certification/all-certifications/cad-mechanical-design-associate', notes: 'Associate-level Autodesk exam (US$150 when checked). The Design and Manufacturing Professional follows.' } },
      { name: 'Siemens NX', aliases: ['NX', 'NX CAD', 'Unigraphics', 'Unigraphics NX'], text: 'Certificate: NX Design Associate, then NX Design Professional (paid)',
        resource: { kind: 'Link', title: 'Siemens NX for students (software and Xcelerator Academy training)', url: 'https://www.siemens.com/en-gb/products/designcenter/nx-cad-software/academic/student-software/', notes: 'Student software and free training. The NX Design Associate exam is paid; the fee was not published when checked.' } },
      { name: 'Autodesk Alias', aliases: ['Alias', 'Alias AutoStudio', 'Alias Surface', 'Alias Concept'], text: 'Certificate: Alias Essentials course certificate (free)',
        resource: { kind: 'Link', title: 'Autodesk Learn: Alias Essentials', url: 'https://www.autodesk.com/learn/ondemand/course/alias-essentials', notes: 'Free on-demand course with a completion certificate. Autodesk has no formal Alias exam.' } },
      { name: 'Rhino (free-form modelling)', aliases: ['Rhino', 'Rhinoceros', 'Rhinoceros 3D', 'Rhino 3D'], text: 'Certificate: Rhino Level 1 Training certificate of achievement (free)',
        resource: { kind: 'Link', title: 'Rhino Level 1 Training (McNeel)', url: 'https://www.rhino3d.com/learner/en-us/courses/rhino-level-1-training-for-rhino-9', notes: 'Free self-paced course with a certificate of achievement. The old Level 1 exam has been retired.' } },
      { name: 'Blender (rendering)', aliases: ['Blender', 'Blender 3D'], text: 'Proof: a published product render set (Blender has no official user certificate)' },
      // ---------- Computational Modelling ----------
      { name: 'Computational modelling', aliases: ['Computational modeling'], text: 'Proof: a verified model with a convergence study; NAFEMS PSE certification later in your career (paid)',
        resource: { kind: 'Link', title: 'NAFEMS Professional Simulation Engineer (PSE) levels', url: 'https://www.nafems.org/professional-development/certification/about/levels/', notes: 'Industry certification for simulation engineers; needs industry experience, so it comes later.' } },
      { name: 'Python for engineering modelling', aliases: ['Engineering Python', 'Python for engineering modeling'], text: 'Certificate: PCEP from the Python Institute (paid), plus the modelling project on GitHub',
        resource: { kind: 'Link', title: 'PCEP – Certified Entry-Level Python Programmer', url: 'https://pythoninstitute.org/pcep', notes: 'The same certificate as the Python skill; the GitHub modelling project is the engineering proof.' } },
      { name: 'Jupyter Notebook', aliases: ['Jupyter', 'Jupyter Notebooks', 'JupyterLab'], text: 'Proof: three public, reproducible notebooks on GitHub (there is no Jupyter certificate)' },
      { name: 'MATLAB', replace: 'certif', text: 'Certificate: MATLAB Onramp (free), then MathWorks Certified MATLAB Associate (paid)',
        resource: { kind: 'Link', title: 'MathWorks certification', url: 'https://www.mathworks.com/certification', notes: 'Onramp certificates are free; the Certified MATLAB Associate exam is paid. QMUL licence includes MathWorks online training.' } },
      { name: 'Simulink', text: 'Certificate: Simulink Onramp (free), then MathWorks Certified Simulink Associate (paid)',
        resource: { kind: 'Link', title: 'MathWorks certification', url: 'https://www.mathworks.com/certification', notes: 'Simulink Onramp certificate is free; the Certified Simulink Associate exam is paid.' } },
      { name: 'Abaqus', aliases: ['Abaqus/CAE', 'SIMULIA Abaqus'], text: 'Certificate: 3DEXPERIENCE Structural Engineer Associate (paid)',
        resource: { kind: 'Link', title: 'Dassault Systèmes associate certifications', url: 'https://www.3ds.com/edu/skills/certification/associate', notes: 'SIMULIA structural certification on 3DEXPERIENCE; the standalone Abaqus exam appears to be retired.' } },
      { name: 'Simcenter HyperMesh (Altair)', aliases: ['HyperMesh', 'Altair HyperMesh', 'Simcenter HyperMesh'], text: 'Certificate: HyperWorks for Pre-Processing Associate Specialist badge (Altair Learning; check cost)',
        resource: { kind: 'Link', title: 'Altair Learning (eLearning and certification)', url: 'https://altair.com/elearning', notes: 'Courses and badges, including HyperWorks for Pre-Processing. Altair is now part of Siemens; check how badges are issued now.' } },
      { name: 'Ansys (simulation)', aliases: ['Ansys', 'Ansys Mechanical', 'Ansys Workbench'], text: 'Certificate: Ansys Innovation Course badges (free), then Ansys Mechanical Foundations certification (paid)',
        resource: { kind: 'Link', title: 'Ansys Innovation Courses', url: 'https://innovationspace.ansys.com/courses', notes: 'Free courses with badges. Ansys is now part of Synopsys; formal certifications run through partners such as CADFEM.' } },
      // ---------- Code ----------
      { name: 'Python', text: 'Certificate: PCEP, then PCAP (Python Institute; paid)',
        resource: { kind: 'Link', title: 'PCEP – Certified Entry-Level Python Programmer', url: 'https://pythoninstitute.org/pcep', notes: 'Entry level; PCAP (associate) follows.' } },
      { name: 'C++', aliases: ['CPP'], text: 'Certificate: CPE, then CPA (C++ Institute; paid)',
        resource: { kind: 'Link', title: 'CPE – C++ Certified Entry-Level Programmer', url: 'https://cppinstitute.org/cpe', notes: 'US$69 when checked; CPA from US$325.' } },
      { name: 'C', aliases: ['C language'], text: 'Certificate: CLE, then CLA (C++ Institute; paid)',
        resource: { kind: 'Link', title: 'CLE – C Certified Entry-Level Programmer', url: 'https://cppinstitute.org/cle', notes: 'US$69 when checked; CLA from US$325.' } },
      { name: 'SQL', text: 'Certificate: Kaggle Intro to SQL (free), then Oracle Database SQL 1Z0-071 (paid)',
        resource: { kind: 'Link', title: 'Kaggle Learn: Intro to SQL', url: 'https://www.kaggle.com/learn/intro-to-sql', notes: 'Free course with a certificate. Oracle 1Z0-071 is the recognised paid exam.' } },
      { name: 'Computer Science foundations', aliases: ['CS foundations', 'Computer science'], text: 'Certificate: Harvard CS50x (free)',
        resource: { kind: 'Link', title: 'Harvard CS50x: FAQs (certificate)', url: 'https://cs50.harvard.edu/x/2026/faqs/', notes: 'Free CS50 certificate when you finish CS50x on cs50.harvard.edu; the edX verified certificate is the paid option.' } },
      { name: 'Git', aliases: ['Git and GitHub', 'GitHub'], text: 'Certificate: GitHub Foundations (paid; check GitHub Education for a student voucher)',
        resource: { kind: 'Link', title: 'GitHub Foundations certification', url: 'https://learn.microsoft.com/en-us/credentials/certifications/github-foundations', notes: 'Exam run through Microsoft Learn. GitHub Education has offered students a free voucher; check the current terms.' } },
    ],
  },

];

/** Lower-case, drop "(…)" notes and anything that isn't a letter, digit, + or #; modeling → modelling. */
export function normName(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/modeling/g, 'modelling')
    .replace(/[^a-z0-9+#]/g, ''); // keep + and # so C, C++ and C# stay different
}

import type { LearningTrack, VisualExperiment } from '../types/portfolio';

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'python',
    name: 'Python',
    shortLabel: 'PY',
    stage: 'Practicing Daily',
    progressPercent: 48,
    focusLine: 'Scripting, OOP, file I/O, and clean problem-solving utilities.',
    cadence: 'Daily Practice',
    topics: [
      { label: 'Core syntax, functions & comprehensions', done: true },
      { label: 'Object-oriented programming & modules', done: true },
      { label: 'CLI mini-tools & structured automation', done: false },
      { label: 'NumPy & Pandas numerical workflows', done: false },
    ],
  },
  {
    id: 'c',
    name: 'C Programming',
    shortLabel: 'C',
    stage: 'Foundations',
    progressPercent: 42,
    focusLine: 'Understanding memory, pointers, recursion, and systems thinking.',
    cadence: 'Coursework + Lab',
    topics: [
      { label: 'Control flow, loops & modular functions', done: true },
      { label: 'Arrays, strings & matrix operations', done: true },
      { label: 'Pointers, dynamic allocation & structs', done: false },
      { label: 'File handling & custom data structures', done: false },
    ],
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    shortLabel: 'ML',
    stage: 'Exploring',
    progressPercent: 24,
    focusLine: 'Building mathematical intuition and reproducing clean Kaggle baselines.',
    cadence: 'Weekly Notebooks',
    topics: [
      { label: 'Python data workflow & exploratory plots', done: true },
      { label: 'Linear algebra & probability intuition', done: false },
      { label: 'Supervised regression & classification', done: false },
      { label: 'Model evaluation & feature engineering', done: false },
    ],
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    shortLabel: 'DSA',
    stage: 'Practicing Daily',
    progressPercent: 35,
    focusLine: 'Pattern recognition, recursion, and Big-O reasoning from first principles.',
    cadence: 'Daily Drills',
    topics: [
      { label: 'Time & space complexity analysis', done: true },
      { label: 'Arrays, two-pointers & hashing basics', done: true },
      { label: 'Recursion, sorting & binary search', done: false },
      { label: 'Linked lists, stacks, queues & trees', done: false },
    ],
  },
];

export const VISUAL_EXPERIMENTS: VisualExperiment[] = [
  {
    id: 'exp-neural-core',
    code: '01',
    title: 'Neural Network Core',
    subtitle: 'Glassmorphic Synaptic Topology',
    description:
      'Visual study exploring layered node connectivity, cyan signal flow, and brushed gold weights inside an obsidian void.',
    src: '/assets/hero-carousel/neural-network-core.webp',
    alt: 'Futuristic 3D glassmorphic neural network core with cyan and champagne gold synaptic pathways',
    tags: ['AI Architecture', 'Topology', '3D Study'],
    accent: 'cyan',
  },
  {
    id: 'exp-ai-compute',
    code: '02',
    title: 'AI Compute Core',
    subtitle: 'Isometric Accelerator Concept',
    description:
      'Hardware-inspired concept highlighting tensor compute silicon, gold trace routing, and optical data corridors.',
    src: '/assets/hero-carousel/ai-compute-processor.webp',
    alt: '3D isometric obsidian AI microchip GPU with gold traces and glowing electric cyan data trails',
    tags: ['Compute', 'Systems', '3D Study'],
    accent: 'gold',
  },
  {
    id: 'exp-tensors',
    code: '03',
    title: 'Transformer Tensors',
    subtitle: 'Attention Beams & Matrix Layers',
    description:
      'Translucent planes representing parallel attention heads linking multi-dimensional embeddings across depth.',
    src: '/assets/hero-carousel/deep-learning-tensors.webp',
    alt: 'Translucent 3D floating tensor layers illuminated by cyan attention beams in dark space',
    tags: ['Transformers', 'Deep Learning', '3D Study'],
    accent: 'cyan',
  },
  {
    id: 'exp-dsa',
    code: '04',
    title: 'Algorithmic Intelligence',
    subtitle: 'Crystalline Graph & Tree Structures',
    description:
      'Spatial metaphor for branching search trees, symmetric graph traversal, and optimal shortest-path logic.',
    src: '/assets/hero-carousel/algorithmic-dsa-structure.webp',
    alt: 'Crystalline 3D algorithmic data structure lattice connected by electric cyan optical edges and gold caps',
    tags: ['DSA', 'Graphs', '3D Study'],
    accent: 'gold',
  },
  {
    id: 'exp-autonomous',
    code: '05',
    title: 'Autonomous AI Systems',
    subtitle: 'Orbital Telemetry Sphere',
    description:
      'Concept study of closed-loop reasoning agents surrounded by concentric telemetry rings and precision gold orbits.',
    src: '/assets/hero-carousel/autonomous-ai-sphere.webp',
    alt: 'Faceted obsidian autonomous AI core orb encircled by brushed gold orbital rings and holographic telemetry arcs',
    tags: ['Agents', 'Three.js', '3D Study'],
    accent: 'cyan',
  },
];

export const ROADMAP_PHASES = [
  {
    year: 'Year 1 • 2026–27',
    title: 'Core Foundations',
    items: 'Python, C, DSA fundamentals, Git discipline, starter Kaggle notebooks & shipping MARSHAL SAM v2.0.',
    active: true,
  },
  {
    year: 'Year 2 • 2027–28',
    title: 'Applied ML & Full-Stack',
    items: 'Classical ML algorithms, NumPy/Pandas/scikit-learn, backend APIs, databases & interactive Three.js builds.',
    active: false,
  },
  {
    year: 'Year 3 • 2028–29',
    title: 'Deep Learning & Internships',
    items: 'PyTorch, transformers, real-world open-source PRs, hackathons & engineering internships.',
    active: false,
  },
  {
    year: 'Year 4 • 2029–30',
    title: 'Production AI Systems',
    items: 'Deployed intelligent products, research capstone, and software / AI engineering roles.',
    active: false,
  },
];

import { LEARNING_TRACKS, ROADMAP_PHASES } from './labData';
import type { NeuroSyncCardResponse, PortfolioData } from '../types/portfolio';
import { createSafeId } from '../utils/security';

export const NEUROSYNC_NAME = 'NeuroSync';

export const NEUROSYNC_GREETING =
  "Hi! I'm **NeuroSync**, Sameer's AI portfolio assistant. Ask me about his skills, projects, B.Tech AI/ML journey, or publications.";

export const QUICK_PROMPTS = [
  'Who is Sameer?',
  'Show tech stack',
  'ML & DSA progress',
  'Projects',
  'YouTube',
  'Contact',
] as const;

function getSafeYoutubeUrl(data: PortfolioData): string {
  const youtubeLink = data.socialLinks.find((s) => s.icon === 'youtube');
  if (
    youtubeLink?.url &&
    !youtubeLink.url.includes('results?search_query=MARSHALs')
  ) {
    return youtubeLink.url;
  }
  return 'https://www.youtube.com/@MARSHALs_SAM';
}

export function buildNeuroSyncSystemInstruction(data: PortfolioData): string {
  const skillsSummary = data.skills
    .map((s) => `${s.name} (${s.stage})`)
    .join(', ');
  const projectsSummary = data.projects
    .map(
      (p) =>
        `- ${p.title} [${p.status}, ${p.category}]: ${p.summary}${p.demoUrl ? ` (Live: ${p.demoUrl})` : ''}${p.githubUrl ? ` (Repo: ${p.githubUrl})` : ''}`,
    )
    .join('\n');
  const socialsSummary = data.socialLinks
    .map((s) => `- ${s.label}: ${s.handle} (${s.url})`)
    .join('\n');

  return [
    `You are ${NEUROSYNC_NAME}, the official AI assistant embedded inside the MARSHAL SAM developer portfolio (https://marshal-sam.cloud.run).`,
    'You represent Mohammad Sameer (brand: MARSHAL SAM — always spelled with a single L).',
    '',
    'Verified profile facts:',
    '- Role: 1st-year B.Tech Computer Science & Engineering (AI & ML) student (2026–2030).',
    '- College: Bansal Institute of Engineering & Technology (AKTU), Lucknow, India.',
    '- Focus: Python, C, Machine Learning, Data Structures & Algorithms (DSA), AI Tools, React, TypeScript, Tailwind CSS, and Three.js.',
    '- Publications: No formal peer-reviewed publications yet (1st-year undergraduate). He shares public engineering logs, code builds on GitHub, and starter notebooks on Kaggle.',
    `- YouTube Channel: MARSHALs SAM (${getSafeYoutubeUrl(data)}).`,
    `- Skills & honest learning stages: ${skillsSummary}.`,
    `- Active Learning Lab progress tracks: ${LEARNING_TRACKS.map((t) => `${t.name} (${t.progressPercent}%, ${t.stage})`).join(', ')}.`,
    '',
    'Projects:',
    projectsSummary,
    '',
    'Verified contact links:',
    socialsSummary,
    '',
    'Behavior rules:',
    '- Respond warmly, concisely, and naturally to greetings and follow-up questions.',
    '- Answer questions about Sameer accurately using only the facts above. Never invent internships, publications, awards, grades, or unbuilt projects.',
    '- Also help visitors solve general Python, C, DSA, AI/ML, React, TypeScript, or tech questions clearly and politely.',
    '- Keep responses concise, structured, and easy to read inside a compact assistant drawer.',
  ].join('\n');
}

export function resolveNeuroSyncCard(
  rawQuery: string,
  data: PortfolioData,
): NeuroSyncCardResponse {
  const query = rawQuery.trim();
  const q = query.toLowerCase();

  const youtubeLink = data.socialLinks.find((s) => s.icon === 'youtube');
  const emailLink = data.socialLinks.find((s) => s.icon === 'email');
  const githubLink = data.socialLinks.find((s) => s.icon === 'github');
  const linkedinLink = data.socialLinks.find((s) => s.icon === 'linkedin');
  const xLink = data.socialLinks.find((s) => s.icon === 'x');

  if (
    q.includes('who') ||
    q.includes('sameer') ||
    q.includes('about') ||
    q.includes('bio') ||
    q.includes('college') ||
    q.includes('aktu') ||
    q.includes('education') ||
    q.includes('marshal')
  ) {
    return {
      id: createSafeId('ns'),
      query,
      intent: 'Identity & Background',
      title: 'Mohammad Sameer • MARSHAL SAM',
      body: data.profile.aboutBio,
      bullets: [
        { label: 'Degree', value: 'B.Tech CSE (AI & ML), 2026–2030' },
        { label: 'Institute', value: 'Bansal Institute of Engineering & Technology (AKTU), Lucknow' },
        { label: 'Focus', value: 'Python, C, ML, DSA, React, TypeScript & Three.js' },
      ],
      action: { label: 'Read About Section', href: '#about' },
      chips: ['Show tech stack', 'ML & DSA progress', 'Projects'],
    };
  }

  if (
    q.includes('stack') ||
    q.includes('skill') ||
    q.includes('tech') ||
    q.includes('tool') ||
    q.includes('language')
  ) {
    return {
      id: createSafeId('ns'),
      query,
      intent: 'Tech Stack Matrix',
      title: `Current Stack (${data.skills.length} Technologies)`,
      body: 'Every skill displays an honest stage — no inflated progress bars.',
      bullets: data.skills.slice(0, 8).map((s) => ({
        label: s.name,
        value: s.stage,
      })),
      action: { label: 'Inspect Tech Matrix', href: '#tech-stack' },
      chips: ['ML & DSA progress', 'Projects', 'Contact'],
    };
  }

  if (
    q.includes('ml') ||
    q.includes('dsa') ||
    q.includes('progress') ||
    q.includes('python') ||
    q.includes('learning') ||
    q.includes('lab') ||
    q.includes('c ') ||
    q === 'c'
  ) {
    return {
      id: createSafeId('ns'),
      query,
      intent: 'Live Learning Lab',
      title: 'Python, C, ML & DSA Progress',
      body: 'Active first-year learning tracks updated steadily as concepts move from exploration to daily muscle memory.',
      bullets: LEARNING_TRACKS.map((t) => ({
        label: `${t.name} (${t.stage})`,
        value: `${t.progressPercent}%`,
      })),
      action: { label: 'Open Live Learning Lab', href: '#lab' },
      chips: ['Projects', 'Roadmap', 'Who is Sameer?'],
    };
  }

  if (
    q.includes('project') ||
    q.includes('build') ||
    q.includes('experiment') ||
    q.includes('portfolio') ||
    q.includes('3d') ||
    q.includes('work')
  ) {
    return {
      id: createSafeId('ns'),
      query,
      intent: 'Featured Builds',
      title: `${data.projects.length} Shipped & Active Builds`,
      body: 'Plus 5 curated 3D AI/ML concept studies inside the Featured Builds & 3D Experiments bento showcase.',
      bullets: data.projects.map((p) => ({
        label: `${p.title} (${p.status})`,
        value: p.category,
      })),
      action: { label: 'Browse Featured Builds', href: '#builds' },
      chips: ['Show tech stack', 'YouTube', 'Contact'],
    };
  }

  if (
    q.includes('youtube') ||
    q.includes('video') ||
    q.includes('channel') ||
    q.includes('yt')
  ) {
    return {
      id: createSafeId('ns'),
      query,
      intent: 'YouTube Channel',
      title: 'MARSHALs SAM on YouTube',
      body: 'Watch walkthroughs, AI/ML experiments, and build-in-public updates on the MARSHALs SAM YouTube channel.',
      bullets: [
        { label: 'Channel Name', value: 'MARSHALs SAM' },
        { label: 'Focus', value: 'AI/ML learning logs, code demos & engineering builds' },
      ],
      action: {
        label: 'Open YouTube (MARSHALs SAM)',
        href: getSafeYoutubeUrl(data),
        external: true,
      },
      chips: ['Contact', 'Projects', 'Who is Sameer?'],
    };
  }

  if (q.includes('roadmap') || q.includes('plan') || q.includes('2030') || q.includes('future')) {
    return {
      id: createSafeId('ns'),
      query,
      intent: '4-Year Engineering Roadmap',
      title: 'B.Tech CSE (AI & ML) Roadmap',
      body: 'A disciplined 4-year progression from first-principles coding to deployed AI systems.',
      bullets: ROADMAP_PHASES.map((p) => ({
        label: `${p.year} — ${p.title}`,
        value: p.active ? 'Active' : 'Upcoming',
      })),
      action: { label: 'Try Roadmap in CLI', href: '#terminal' },
      chips: ['ML & DSA progress', 'Projects', 'Contact'],
    };
  }

  if (
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('hire') ||
    q.includes('connect') ||
    q.includes('social') ||
    q.includes('linkedin') ||
    q.includes('github') ||
    q.includes('twitter') ||
    q.includes('x ')
  ) {
    const emailAddress = emailLink?.handle || 'mdsameeransari669@gmail.com';
    return {
      id: createSafeId('ns'),
      query,
      intent: 'Connect Hub',
      title: 'Direct Channels & Collaborations',
      body: 'Open to learning, collaborating, peer reviews, and connecting with fellow engineers and AI builders.',
      bullets: [
        { label: 'Email', value: emailAddress },
        { label: 'GitHub', value: githubLink?.handle || 'mdsameer-ai' },
        { label: 'LinkedIn', value: linkedinLink?.handle || 'mdsameer-ai' },
        { label: 'X (Twitter)', value: xLink?.handle || '@mdsameer_ai' },
        { label: 'YouTube', value: youtubeLink?.handle || 'MARSHALs SAM' },
      ],
      copyValue: { label: 'Email', value: emailAddress },
      action: { label: 'Jump to Connect Hub', href: '#connect' },
      chips: ['Who is Sameer?', 'Projects', 'YouTube'],
    };
  }

  return {
    id: createSafeId('ns'),
    query,
    intent: `${NEUROSYNC_NAME} Help`,
    title: 'Try one of these portfolio queries',
    body: `I didn't match "${query}" directly. Pick a quick prompt below, ask about Sameer's stack, projects, or publications, or connect your own free Gemini key under Own Key.`,
    bullets: [
      { label: 'Bio', value: '"Who is Sameer?"' },
      { label: 'Skills', value: '"Python", "DSA", or "Show tech stack"' },
      { label: 'Links', value: '"Projects", "YouTube", or "Contact"' },
    ],
    action: { label: 'Open Developer Terminal', href: '#terminal' },
    chips: ['Who is Sameer?', 'Show tech stack', 'Projects', 'Contact'],
  };
}

interface KnowledgeEntry {
  keywords: string[];
  phrases?: string[];
  weight?: number;
  reply: (data: PortfolioData) => string;
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.#+@\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

const NEUROSYNC_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: ['hi', 'hello', 'hey', 'hii', 'yo', 'namaste', 'hola', 'greetings'],
    phrases: ['good morning', 'good afternoon', 'good evening', 'sup'],
    reply: () => NEUROSYNC_GREETING,
  },
  {
    keywords: ['how are you', 'whats up', 'doing'],
    phrases: ['how are you', "how's it going", 'what is up', "what's up"],
    reply: () =>
      `Online and ready! Ask me about **Mohammad Sameer's** AI/ML journey, skills, projects, publications, or contact links.`,
  },
  {
    keywords: ['thanks', 'thank', 'thx', 'appreciated', 'awesome', 'nice', 'cool'],
    phrases: ['thank you', 'great portfolio', 'looks good', 'well done'],
    reply: () =>
      `Glad to help! Reach Sameer directly at **mdsameeransari669@gmail.com** or connect on [GitHub](https://github.com/mdsameer-ai).`,
  },
  {
    keywords: ['bye', 'goodbye', 'cya', 'later'],
    phrases: ['see you', 'good night'],
    reply: () =>
      `See you around! Come back anytime to follow Sameer's **B.Tech AI & ML** journey (2026–2030).`,
  },
  {
    keywords: ['neurosync', 'bot', 'assistant', 'byok', 'gemini', 'powered', 'offline', 'free'],
    phrases: ['who are you', 'what are you', 'how do you work', 'api key', 'smart local'],
    reply: () =>
      `I'm **NeuroSync**, Sameer's built-in portfolio assistant running in **Smart Local** mode (₹0, no external API key required).\n\n- **Optional Live Gemini:** Click **Own Key** below to store a free Google AI Studio key only in this browser's \`localStorage\`, or deploy the free Cloudflare Worker proxy (\`workers/gemini-proxy/\`).`,
  },
  {
    keywords: ['publication', 'publications', 'paper', 'papers', 'research', 'journal', 'arxiv', 'blog', 'articles'],
    phrases: ['published papers', 'research work', 'any publications'],
    weight: 2,
    reply: () =>
      `**Publications & Research (Honest Status)**\n\nAs a **1st-year B.Tech CSE (AI & ML)** student, Sameer doesn't have formal peer-reviewed research publications yet — he's focused on strong fundamentals first.\n\nYou can follow his public learning notes and experiments here:\n- **Kaggle:** [sameer92786](https://www.kaggle.com/sameer92786)\n- **GitHub:** [mdsameer-ai](https://github.com/mdsameer-ai)\n- **YouTube:** [MARSHALs SAM](https://www.youtube.com/@MARSHALs_SAM)`,
  },
  {
    keywords: ['sameer', 'mohammad', 'marshal', 'creator', 'founder', 'owner', 'author', 'bio', 'about'],
    phrases: ['who is sameer', 'who is marshal sam', 'tell me about sameer', 'who built this'],
    weight: 2,
    reply: (data) =>
      `**Mohammad Sameer** (brand: **MARSHAL SAM**)\n\n${data.profile.aboutBio}\n\n- **Degree:** B.Tech CSE (AI & ML), 2026–2030\n- **Institute:** Bansal Institute of Engineering & Technology (AKTU), Lucknow, India\n- **Live Site:** [marshal-sam.cloud.run](https://marshal-sam.cloud.run)`,
  },
  {
    keywords: ['college', 'university', 'aktu', 'bansal', 'biet', 'lucknow', 'india', 'study', 'degree', 'btech', 'education', 'campus', 'year'],
    phrases: ['where does he study', 'which college', 'b.tech', 'first year', '1st year'],
    weight: 2,
    reply: () =>
      `Sameer is a **1st-year B.Tech CSE (AI & ML)** undergraduate (2026–2030) at **Bansal Institute of Engineering & Technology (AKTU)** in **Lucknow, India**.`,
  },
  {
    keywords: ['python', 'py', 'numpy', 'pandas', 'scripting', 'oop'],
    phrases: ['python progress', 'know python'],
    reply: () =>
      `**Python — Practicing Daily (48%)**\n\n- Core syntax, OOP, comprehensions, file I/O, CLI utilities, and preparing for NumPy & Pandas workflows.\n- Practice lab: [GitHub](https://github.com/mdsameer-ai) & starter notebooks on [Kaggle](https://www.kaggle.com/sameer92786).`,
  },
  {
    keywords: ['pointer', 'pointers', 'memory', 'systems', 'struct', 'structs'],
    phrases: ['c language', 'c programming', 'know c', 'learn c'],
    reply: () =>
      `**C Programming — Foundations (42%)**\n\n- Control flow, arrays, strings, matrices, pointers, dynamic allocation, and structs.\n- Building genuine first-principles intuition for memory layout and systems performance.`,
  },
  {
    keywords: ['dsa', 'algorithm', 'algorithms', 'leetcode', 'recursion', 'big-o', 'complexity', 'array', 'arrays', 'tree', 'graph'],
    phrases: ['data structures', 'dsa progress', 'start dsa', 'learn dsa'],
    reply: () =>
      `**Data Structures & Algorithms — Practicing Daily (35%)**\n\n- Covered: Big-O complexity, arrays, two-pointers, and hashing basics.\n- Up next: Recursion, sorting, binary search, linked lists, stacks, queues, and trees.\n- **Tip:** Master Big-O and array patterns first, solve 1–2 problems daily, and trace edge cases by hand before coding.`,
  },
  {
    keywords: ['ml', 'ai', 'kaggle', 'notebook', 'notebooks', 'dataset', 'datasets', 'model', 'regression', 'classification'],
    phrases: ['machine learning', 'deep learning', 'start ml', 'learn ml', 'ai & ml', 'ai/ml'],
    reply: () =>
      `**Machine Learning — Exploring (24%)**\n\n- Python data workflows, exploratory plots, linear algebra & probability intuition, and starter notebooks on [Kaggle (@sameer92786)](https://www.kaggle.com/sameer92786).\n- **Tip:** Strengthen Python + math foundations (vectors, derivatives, probability) before deep frameworks, and reproduce clean baseline models first.`,
  },
  {
    keywords: ['react', 'typescript', 'ts', 'javascript', 'js', 'tailwind', 'css', 'vite', 'frontend', 'ui'],
    phrases: ['web dev', 'web stack', 'front end', 'tech stack'],
    reply: (data) =>
      `**Frontend & Web Stack**\n\n- **TypeScript:** Practicing Daily\n- **React:** Foundations\n- **Tailwind CSS:** Foundations\n- Total tracked skills: **${data.skills.length}** across Languages, AI & Data, and Core CS & Tools.`,
  },
  {
    keywords: ['three', 'threejs', 'three.js', 'webgl', '3d', 'canvas', 'animation', 'framer', 'motion'],
    phrases: ['3d visuals', '3d experiments'],
    reply: () =>
      `**3D & Motion Engineering**\n\n- **Three.js (Exploring):** Interactive 3D concepts, lighting, and lightweight Canvas motion.\n- **Hero Neural Core:** 60fps 3D-projected Fibonacci neural sphere with pointer tilt parallax, respecting \`prefers-reduced-motion\` and the navbar **Full / Lite Mode** toggle.`,
  },
  {
    keywords: ['stack', 'skills', 'technologies', 'tools', 'languages', 'matrix'],
    phrases: ['show tech stack', 'what skills', 'what does he know'],
    weight: 2,
    reply: (data) =>
      `**Current Tech Stack (${data.skills.length} Skills)**\n\n${data.skills.map((s) => `- **${s.name}:** ${s.stage}`).join('\n')}`,
  },
  {
    keywords: ['project', 'projects', 'build', 'builds', 'app', 'website', 'portfolio', 'hosting', 'deploy', 'deployed', 'cloud', 'repo', 'code'],
    phrases: ['marshal-sam.cloud.run', 'cloud run', 'source code', 'what has he built'],
    weight: 2,
    reply: (data) =>
      `**Featured Builds & Experiments**\n\n${data.projects.map((p) => `- **${p.title}** (${p.status} • ${p.category}) — ${p.summary}`).join('\n')}\n\n- **Live Site:** [marshal-sam.cloud.run](https://marshal-sam.cloud.run)\n- **Repo:** [marshal-sam-portfolio](https://github.com/mdsameer-ai/marshal-sam-portfolio)`,
  },
  {
    keywords: ['roadmap', 'plan', 'future', '2027', '2028', '2029', '2030', 'journey', 'timeline', 'milestone', 'log'],
    phrases: ['learning log', '4-year plan', 'four year'],
    reply: () =>
      `**4-Year B.Tech CSE (AI & ML) Roadmap**\n\n${ROADMAP_PHASES.map((p) => `- **${p.year} — ${p.title}:** ${p.items}${p.active ? ' *(Active)*' : ''}`).join('\n')}`,
  },
  {
    keywords: ['youtube', 'yt', 'video', 'videos', 'channel', 'subscribe', 'marshals'],
    phrases: ['youtube channel', 'marshals sam'],
    weight: 2,
    reply: (data) =>
      `**MARSHALs SAM on YouTube**\n\nWatch AI/ML learning logs, code walkthroughs, and build-in-public updates:\n- [${getSafeYoutubeUrl(data)}](${getSafeYoutubeUrl(data)})`,
  },
  {
    keywords: ['kaggle', 'competition', 'sameer92786'],
    weight: 2,
    reply: () =>
      `**Kaggle Profile**\n\nStarter datasets and ML notebooks:\n- [https://www.kaggle.com/sameer92786](https://www.kaggle.com/sameer92786)`,
  },
  {
    keywords: ['github', 'git', 'open-source', 'mdsameer-ai'],
    weight: 2,
    reply: () =>
      `**GitHub Profile**\n\n- [https://github.com/mdsameer-ai](https://github.com/mdsameer-ai)\n- Portfolio repo: [marshal-sam-portfolio](https://github.com/mdsameer-ai/marshal-sam-portfolio)`,
  },
  {
    keywords: ['linkedin', 'twitter', 'social', 'socials', 'contact', 'connect', 'email', 'mail', 'gmail', 'reach', 'dm'],
    phrases: ['get in touch', 'how to contact', 'social links', 'email address'],
    weight: 2,
    reply: (data) =>
      `**Connect with Mohammad Sameer**\n\n${data.socialLinks.map((s) => `- **${s.label}:** [${s.handle}](${s.url})`).join('\n')}`,
  },
  {
    keywords: ['hire', 'internship', 'intern', 'collab', 'collaborate', 'work', 'freelance', 'feedback', 'mentor'],
    phrases: ['work together', 'open to collaborate', 'give feedback'],
    reply: () =>
      `Sameer is **open to learning, collaborating, peer code reviews, and beginner-friendly AI/ML or web projects**.\n\n- **Email:** [mdsameeransari669@gmail.com](mailto:mdsameeransari669@gmail.com)\n- **LinkedIn:** [linkedin.com/in/mdsameer-ai](https://www.linkedin.com/in/mdsameer-ai)`,
  },
  {
    keywords: ['difference', 'compare', 'vs', 'versus'],
    phrases: ['python vs c', 'c vs python'],
    reply: () =>
      `**Python vs C**\n\n- **C** teaches *how computers work*: memory addresses, pointers, manual allocation, and fast compiled execution.\n- **Python** optimizes for *speed of thinking*: clean syntax, scripting, and the dominant AI/ML ecosystem.\n\nThat's why Sameer practices **both** side by side in Year 1.`,
  },
  {
    keywords: ['terminal', 'cli', 'command', 'lite', 'mode', 'performance', 'shortcut'],
    phrases: ['cmd+k', 'ctrl+k', 'lite mode'],
    reply: () =>
      `**Portfolio Interactive Features**\n\n- **NeuroSync Assistant:** Click the floating right-edge **NeuroSync** tab or press \`Cmd/Ctrl + K\`.\n- **Developer Terminal:** Scroll to **#terminal** (\`sameer@marshal-sam:~$\`) and try \`help\`, \`about\`, \`skills\`, \`projects\`, \`roadmap\`, \`socials\`, or \`clear\`.\n- **Performance Mode:** Toggle **Full / Lite** in the navbar.`,
  },
];

export function resolveNeuroSyncLocalReply(
  rawQuery: string,
  data: PortfolioData,
): string {
  const trimmed = rawQuery.trim();
  const q = trimmed.toLowerCase();
  const words = normalizeWords(trimmed);

  if (q === 'c') {
    const cEntry = NEUROSYNC_KNOWLEDGE_BASE.find((e) =>
      e.phrases?.includes('c programming'),
    );
    if (cEntry) return cEntry.reply(data);
  }

  let bestScore = 0;
  let bestEntry: KnowledgeEntry | null = null;

  for (const entry of NEUROSYNC_KNOWLEDGE_BASE) {
    let score = 0;
    const weight = entry.weight ?? 1;

    if (entry.phrases) {
      for (const phrase of entry.phrases) {
        if (q.includes(phrase)) score += 3 * weight;
      }
    }
    for (const kw of entry.keywords) {
      if (words.includes(kw)) {
        score += 2 * weight;
      } else if (kw.length >= 4 && q.includes(kw)) {
        score += 1 * weight;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore > 0) {
    return bestEntry.reply(data);
  }

  return `I didn't find *"${trimmed}"* in my local knowledge base yet.\n\nTry asking about Sameer's **skills**, **projects**, **B.Tech AI/ML journey**, **publications**, **YouTube**, or **contact links** — or click **Own Key** below for live Gemini replies at ₹0.`;
}

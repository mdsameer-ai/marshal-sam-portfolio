import { LEARNING_TRACKS, ROADMAP_PHASES } from '../data/labData';
import type { AssistantCardResponse, PortfolioData } from '../types/portfolio';
import { createSafeId } from './security';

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

export function buildPortfolioSystemInstruction(data: PortfolioData): string {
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
    'You are the official AI assistant embedded inside the MARSHAL SAM developer portfolio (https://marshal-sam.cloud.run).',
    'You represent Mohammad Sameer (brand: MARSHAL SAM — always spelled with a single L).',
    '',
    'Verified profile facts:',
    '- Role: 1st-year B.Tech Computer Science & Engineering (AI & ML) student (2026–2030).',
    '- College: Bansal Institute of Engineering & Technology (AKTU), Lucknow, India.',
    '- Focus: Python, C, Machine Learning, Data Structures & Algorithms (DSA), AI Tools, React, TypeScript, Tailwind CSS, and Three.js.',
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
    '- Respond warmly and naturally to greetings and follow-up questions.',
    '- Answer questions about Sameer accurately using only the facts above. Never invent internships, awards, grades, or unbuilt projects.',
    '- Also help visitors solve general Python, C, DSA, AI/ML, React, TypeScript, or tech questions clearly and politely.',
    '- Keep responses concise, structured, and easy to read inside a compact command palette.',
  ].join('\n');
}

export function resolveAssistantQuery(
  rawQuery: string,
  data: PortfolioData,
): AssistantCardResponse {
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
      id: createSafeId('ai'),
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
      id: createSafeId('ai'),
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
      id: createSafeId('ai'),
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
      id: createSafeId('ai'),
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
      id: createSafeId('ai'),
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
      id: createSafeId('ai'),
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
      id: createSafeId('ai'),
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
    id: createSafeId('ai'),
    query,
    intent: 'Local Assistant Help',
    title: 'Try one of these portfolio queries',
    body: `I didn't match "${query}" directly. Pick a quick prompt below, type a question about Sameer's stack or projects, or add your own free Gemini key in the footer for open-ended chat.`,
    bullets: [
      { label: 'Bio', value: '"Who is Sameer?"' },
      { label: 'Skills', value: '"Python", "DSA", or "Show tech stack"' },
      { label: 'Links', value: '"Projects", "YouTube", or "Contact"' },
    ],
    action: { label: 'Open Developer Terminal', href: '#terminal' },
    chips: ['Who is Sameer?', 'Show tech stack', 'Projects', 'Contact'],
  };
}

interface SmartQaEntry {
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

const SMART_QA_ENTRIES: SmartQaEntry[] = [
  {
    keywords: ['hi', 'hello', 'hey', 'hii', 'yo', 'namaste', 'hola', 'greetings'],
    phrases: ['good morning', 'good afternoon', 'good evening', 'sup'],
    reply: () =>
      `Hey! I'm the **MARSHAL SAM** portfolio assistant for **Mohammad Sameer**.\n\nAsk me anything about:\n- **Profile & College** — B.Tech CSE (AI & ML) at BIET (AKTU), Lucknow\n- **Skills & Progress** — Python, C, ML, DSA, React, TypeScript & Three.js\n- **Projects & Links** — [marshal-sam.cloud.run](https://marshal-sam.cloud.run), **MARSHALs SAM** YouTube, GitHub, Kaggle & Email\n- **Beginner Tips** — e.g., *"How to start DSA?"* or *"Python vs C?"*\n\n*(Tip: Click **Own Key** in the footer anytime to connect your own free Gemini API key in this browser only.)*`,
  },
  {
    keywords: ['how are you', 'whats up', 'doing'],
    phrases: ['how are you', "how's it going", 'what is up', "what's up"],
    reply: () =>
      `Running smoothly at zero latency! Ready to walk you through **Mohammad Sameer's** AI/ML journey, tech stack, projects, or verified contact links. What would you like to explore?`,
  },
  {
    keywords: ['thanks', 'thank', 'thx', 'appreciated', 'awesome', 'nice', 'cool'],
    phrases: ['thank you', 'great portfolio', 'looks good', 'well done'],
    reply: () =>
      `You're welcome! Thanks for visiting **MARSHAL SAM** ([marshal-sam.cloud.run](https://marshal-sam.cloud.run)). If you have feedback or want to collaborate, feel free to reach out at **mdsameeransari669@gmail.com** or connect on [GitHub](https://github.com/mdsameer-ai).`,
  },
  {
    keywords: ['bye', 'goodbye', 'cya', 'later'],
    phrases: ['see you', 'good night'],
    reply: () =>
      `Take care and happy building! Feel free to come back anytime to track Sameer's **B.Tech AI & ML** progress (2026–2030).`,
  },
  {
    keywords: ['bot', 'assistant', 'byok', 'gemini', 'powered', 'offline', 'free'],
    phrases: ['who are you', 'what are you', 'how do you work', 'api key', 'smart local'],
    reply: () =>
      `I'm **MARSHAL SAM's** built-in portfolio assistant, currently running in **Smart Local** mode (₹0, zero external API keys needed).\n\n- **Right now:** Instant rule-based answers trained on Mohammad Sameer's verified portfolio data and core CS FAQs.\n- **Optional Live Gemini:** Click **Own Key** below to save your own free Google AI Studio key strictly inside this browser's \`localStorage\`, or deploy the included free Cloudflare Worker proxy (\`workers/gemini-proxy/\`).`,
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
      `Sameer is a **1st-year B.Tech CSE (AI & ML)** undergraduate (2026–2030) at **Bansal Institute of Engineering & Technology (AKTU)** in **Lucknow, India**.\n\nOutside coursework, he builds in public across Python, C, Machine Learning, Data Structures & Algorithms, and modern web engineering.`,
  },
  {
    keywords: ['python', 'py', 'numpy', 'pandas', 'scripting', 'oop'],
    phrases: ['python progress', 'know python'],
    reply: () =>
      `**Python — Practicing Daily (48%)**\n\n- **Current focus:** Core syntax, OOP, comprehensions, file I/O, CLI utilities, and preparing for NumPy & Pandas workflows.\n- **Practice lab:** [Python, C & ML Foundations Lab](https://github.com/mdsameer-ai) and starter notebooks on [Kaggle](https://www.kaggle.com/sameer92786).`,
  },
  {
    keywords: ['pointer', 'pointers', 'memory', 'systems', 'struct', 'structs'],
    phrases: ['c language', 'c programming', 'know c', 'learn c'],
    reply: () =>
      `**C Programming — Foundations (42%)**\n\n- **Current focus:** Control flow, modular functions, arrays, strings, matrices, pointers, dynamic allocation, and structs.\n- **Why C?** To build genuine first-principles understanding of memory layout and how software actually runs on hardware.`,
  },
  {
    keywords: ['dsa', 'algorithm', 'algorithms', 'leetcode', 'recursion', 'big-o', 'complexity', 'array', 'arrays', 'tree', 'graph'],
    phrases: ['data structures', 'dsa progress', 'start dsa', 'learn dsa'],
    reply: () =>
      `**Data Structures & Algorithms — Practicing Daily (35%)**\n\n- **Covered so far:** Time/space complexity (Big-O), arrays, two-pointers, and hashing basics.\n- **Up next:** Recursion, sorting, binary search, linked lists, stacks, queues, and trees.\n- **Quick tip to start DSA:** Master Big-O and array patterns first, solve 1–2 problems daily consistently, and trace edge cases by hand before coding.`,
  },
  {
    keywords: ['ml', 'ai', 'kaggle', 'notebook', 'notebooks', 'dataset', 'datasets', 'model', 'regression', 'classification'],
    phrases: ['machine learning', 'deep learning', 'start ml', 'learn ml', 'ai & ml', 'ai/ml'],
    reply: () =>
      `**Machine Learning — Exploring (24%)**\n\n- **Current focus:** Python data workflows, exploratory plots, linear algebra & probability intuition, and reproducible starter notebooks on [Kaggle (@sameer92786)](https://www.kaggle.com/sameer92786).\n- **Quick tip to start ML:** Build solid Python + math basics (vectors, derivatives, probability) before jumping into PyTorch or LLMs — then train small supervised baselines on clean Kaggle datasets.`,
  },
  {
    keywords: ['react', 'typescript', 'ts', 'javascript', 'js', 'tailwind', 'css', 'vite', 'frontend', 'ui'],
    phrases: ['web dev', 'web stack', 'front end', 'tech stack'],
    reply: (data) =>
      `**Frontend & Web Stack**\n\n- **TypeScript:** Practicing Daily — strongly typed React components and interfaces\n- **React:** Foundations — hooks, composition, and responsive architecture\n- **Tailwind CSS:** Foundations — design tokens, obsidian glassmorphism, and mobile-first Bento grids\n- **Total tracked skills:** ${data.skills.length} across Languages, AI & Data, and Core CS & Tools.\n\nJump to **#tech-stack** to inspect every skill badge and stage.`,
  },
  {
    keywords: ['three', 'threejs', 'three.js', 'webgl', '3d', 'canvas', 'animation', 'framer', 'motion'],
    phrases: ['3d visuals', '3d experiments'],
    reply: () =>
      `**3D & Motion Engineering**\n\n- **Three.js (Exploring):** Interactive 3D concepts, lighting, and lightweight Canvas motion.\n- **Live on v2.0:** Performance-first 60fps neural particle canvas, Framer Motion spring transitions, \`prefers-reduced-motion\` support, and a navbar **Full / Lite Mode** toggle for smooth mobile speed.\n- **Visual Studies:** 5 curated 3D AI/ML studies inside the **Featured Builds** section.`,
  },
  {
    keywords: ['stack', 'skills', 'technologies', 'tools', 'languages', 'matrix'],
    phrases: ['show tech stack', 'what skills', 'what does he know'],
    weight: 2,
    reply: (data) =>
      `**Current Tech Stack (${data.skills.length} Skills)**\n\n${data.skills.map((s) => `- **${s.name}:** ${s.stage}`).join('\n')}\n\nEvery stage is kept honest — no fake 99% bars.`,
  },
  {
    keywords: ['project', 'projects', 'build', 'builds', 'app', 'website', 'portfolio', 'hosting', 'deploy', 'deployed', 'cloud', 'repo', 'code'],
    phrases: ['marshal-sam.cloud.run', 'cloud run', 'source code', 'what has he built'],
    weight: 2,
    reply: (data) =>
      `**Featured Builds & Experiments**\n\n${data.projects.map((p) => `- **${p.title}** (${p.status} • ${p.category}) — ${p.summary}`).join('\n')}\n\n- **Live Portfolio:** [marshal-sam.cloud.run](https://marshal-sam.cloud.run)\n- **Source Code:** [github.com/mdsameer-ai/marshal-sam-portfolio](https://github.com/mdsameer-ai/marshal-sam-portfolio)\n- Plus 5 curated 3D AI/ML concept visuals in the **#builds** section.`,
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
      `**MARSHALs SAM on YouTube**\n\nWatch AI/ML learning logs, code walkthroughs, and build-in-public updates:\n- [https://www.youtube.com/@MARSHALs_SAM](${getSafeYoutubeUrl(data)})`,
  },
  {
    keywords: ['kaggle', 'competition', 'sameer92786'],
    weight: 2,
    reply: () =>
      `**Kaggle Profile**\n\nExplore Sameer's starter datasets and ML notebooks:\n- [https://www.kaggle.com/sameer92786](https://www.kaggle.com/sameer92786) (Handle: \`sameer92786\`)`,
  },
  {
    keywords: ['github', 'git', 'open-source', 'mdsameer-ai'],
    weight: 2,
    reply: () =>
      `**GitHub Profile**\n\nFollow commits, DSA practice, and open repositories:\n- [https://github.com/mdsameer-ai](https://github.com/mdsameer-ai)\n- Portfolio repo: [marshal-sam-portfolio](https://github.com/mdsameer-ai/marshal-sam-portfolio)`,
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
      `Sameer is **open to learning, collaborating, peer code reviews, and beginner-friendly AI/ML or web projects**.\n\nReach out directly:\n- **Email:** [mdsameeransari669@gmail.com](mailto:mdsameeransari669@gmail.com)\n- **LinkedIn:** [linkedin.com/in/mdsameer-ai](https://www.linkedin.com/in/mdsameer-ai)`,
  },
  {
    keywords: ['difference', 'compare', 'vs', 'versus'],
    phrases: ['python vs c', 'c vs python'],
    reply: () =>
      `**Python vs C (Quick Take)**\n\n- **C** teaches *how computers actually work*: memory addresses, pointers, manual allocation, and ultra-fast compiled execution.\n- **Python** optimizes for *speed of thinking*: clean syntax, rapid prototyping, scripting, and the dominant AI/ML ecosystem.\n\nThat's why Sameer practices **both** side by side in Year 1!`,
  },
  {
    keywords: ['terminal', 'cli', 'command', 'lite', 'mode', 'performance', 'shortcut'],
    phrases: ['cmd+k', 'ctrl+k', 'lite mode'],
    reply: () =>
      `**Portfolio Interactive Features**\n\n- **AI Command Palette:** Press \`Cmd/Ctrl + K\` from anywhere.\n- **Developer Terminal:** Scroll to **#terminal** (\`sameer@marshal-sam:~$\`) and try \`help\`, \`about\`, \`skills\`, \`projects\`, \`roadmap\`, \`socials\`, or \`clear\`.\n- **Performance Mode:** Toggle **Full / Lite** in the navbar to disable canvas animations and blur on older devices.`,
  },
];

export function resolveSmartLocalReply(
  rawQuery: string,
  data: PortfolioData,
): string {
  const trimmed = rawQuery.trim();
  const q = trimmed.toLowerCase();
  const words = normalizeWords(trimmed);

  // Special case: bare single letter "c" refers to C programming
  if (q === 'c') {
    const cEntry = SMART_QA_ENTRIES.find((e) => e.phrases?.includes('c programming'));
    if (cEntry) return cEntry.reply(data);
  }

  let bestScore = 0;
  let bestEntry: SmartQaEntry | null = null;

  for (const entry of SMART_QA_ENTRIES) {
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

  return `I don't have a live AI backend connected right now, and I didn't recognize *"${trimmed}"* in my local portfolio knowledge base.\n\nTry asking:\n- *"Who is Sameer?"* or *"Where does he study?"*\n- *"Python"*, *"C"*, *"ML"*, *"DSA"*, or *"Tech stack"*\n- *"Projects"*, *"Roadmap"*, *"YouTube"*, *"Kaggle"*, or *"Contact"*\n- *"How to start DSA?"* or *"Python vs C?"*\n\n*(For open-ended AI chat at ₹0, click **Own Key** below to connect your free Google AI Studio Gemini key in this browser.)*`;
}

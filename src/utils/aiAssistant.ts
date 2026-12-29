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
        href:
          youtubeLink?.url && !youtubeLink.url.includes('results?search_query=MARSHALs')
            ? youtubeLink.url
            : 'https://www.youtube.com/@MARSHALs_SAM',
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
    body: `I didn't match "${query}" directly. This assistant runs locally with zero external API keys — pick a prompt below or open the interactive terminal.`,
    bullets: [
      { label: 'Bio', value: '"Who is Sameer?"' },
      { label: 'Skills', value: '"Show tech stack" or "ML & DSA progress"' },
      { label: 'Links', value: '"Projects", "YouTube", or "Contact"' },
    ],
    action: { label: 'Open Developer Terminal', href: '#terminal' },
    chips: ['Who is Sameer?', 'Show tech stack', 'Projects', 'Contact'],
  };
}

// Single source of truth for all portfolio facts.
// Imported by the UI *and* by the chat agent (api/chat.ts) — keep it free of
// browser- or Vite-only imports so the Edge function can bundle it.

export const personalInfo = {
  name: 'Piotr Gosiewski',
  firstName: 'Piotr',
  lastName: 'Gosiewski',
  role: 'Developer & Agent Orchestrator',
  tagline: 'Ich baue Produkte, die nicht nur funktionieren, sondern begeistern.',
  location: 'Hamburg, DE',
  timezone: 'Europe/Berlin',
  available: true,
  email: 'hello@piotr.dev',
} as const

export const focusAreas = [
  'KI-Anwendungen',
  'RAG-Pipelines',
  'Workflow-Automatisierung',
  'moderne Web-Apps',
] as const

export const stack = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'Python',
  'PostgreSQL',
  'LangChain',
  'OpenAI',
] as const

export const interests = ['Fitness', 'Laufen', 'Gitarre', 'Musik'] as const

export const experience = [
  {
    year: '2025',
    company: 'OMR Education',
    position: 'Frontend Developer & Automation Engineer',
    url: 'https://education.omr.com',
  },
  {
    year: '2022',
    company: 'Paranote',
    position: 'Software Engineer & Co-Founder',
    url: 'https://paranote.de',
  },
  {
    year: '2017',
    company: 'Georg-August-Universität Göttingen',
    position: 'Economics B.Sc.',
    url: 'https://uni-goettingen.de',
  },
] as const

// `verified: false` = placeholder entry. The chat agent only ever sees
// verified projects, so it can't present placeholders as real work.
export const projects = [
  {
    id: 'paranote',
    verified: true,
    title: 'Paranote',
    tag: 'SaaS',
    tech: 'React · Node.js · OpenAI',
    url: 'https://paranote.de',
    color: '#1a1a2e',
    image: '/paranote-preview.png',
  },
  {
    id: 'omr-dashboard',
    verified: false,
    title: 'OMR Dashboard',
    tag: 'Internal',
    tech: 'Next.js · TypeScript · Tailwind',
    url: '#',
    color: '#16213e',
  },
  {
    id: 'ki-chatbot',
    verified: false,
    title: 'KI-Chatbot',
    tag: 'AI',
    tech: 'LangChain · Gemini · Vercel AI',
    url: '#',
    color: '#0f3460',
  },
  {
    id: 'portfolio-site',
    verified: true,
    title: 'Portfolio Site',
    tag: 'Personal',
    tech: 'React · Framer Motion · Vite',
    url: '#',
    color: '#533483',
  },
  {
    id: 'e-commerce-app',
    verified: false,
    title: 'E-Commerce App',
    tag: 'Freelance',
    tech: 'Next.js · Stripe · Prisma',
    url: '#',
    color: '#e94560',
  },
  {
    id: 'analytics-tool',
    verified: false,
    title: 'Analytics Tool',
    tag: 'B2B',
    tech: 'Python · FastAPI · React',
    url: '#',
    color: '#1a1a2e',
  },
  {
    id: 'mobile-app',
    verified: false,
    title: 'Mobile App',
    tag: 'Startup',
    tech: 'React Native · Firebase',
    url: '#',
    color: '#0f3460',
  },
  {
    id: 'cms-platform',
    verified: false,
    title: 'CMS Platform',
    tag: 'Agency',
    tech: 'Next.js · Sanity · Vercel',
    url: '#',
    color: '#533483',
  },
] as const

export const socials = [
  { label: 'LinkedIn', url: 'https://linkedin.com/in/piotrgosiewski' },
  { label: 'GitHub', url: 'https://github.com/piotrgosiewski' },
  { label: 'Instagram', url: 'https://instagram.com/piotrgosiewski' },
  { label: 'Email', url: 'mailto:hello@piotr.dev' },
] as const

export const suggestedQuestions = [
  'Wo arbeitet Piotr gerade?',
  'Zeig mir Piotrs Projekte',
  'Ist Piotr gerade verfügbar?',
] as const

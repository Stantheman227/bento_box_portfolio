// Single source of truth for all portfolio facts.
// Imported by the UI *and* by the chat agent (api/chat.ts) — keep it free of
// browser- or Vite-only imports so the Edge function can bundle it.

export const personalInfo = {
  name: 'Piotr Gosiewski',
  firstName: 'Piotr',
  lastName: 'Gosiewski',
  role: 'Developer & Agent Orchestrator',
  tagline:
    'Ich baue Produkte, die nicht nur funktionieren, sondern begeistern.',
  location: 'Hamburg, DE',
  timezone: 'Europe/Berlin',
  available: true,
  email: 'Piotr.Gosiewski@hotmail.de',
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
    position: 'AI Engineer',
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

export type ProjectTone = 'violet' | 'amber' | 'rose' | 'blue' | 'green'

export type Project = {
  id: string
  // `verified: false` = placeholder entry. The chat agent only ever sees
  // verified projects, so it can't present placeholders as real work.
  verified: boolean
  title: string
  tag: string
  tech: string
  color: string
  tone: ProjectTone
  image?: string
  imageDark?: string
  outcome?: string
  description: string
  features: string[]
  liveUrl?: string
  repoUrl?: string
}

export const projects: Project[] = [
  {
    id: 'paranote',
    verified: true,
    title: 'Paranote',
    tag: 'SaaS',
    tech: 'React · Node.js · OpenAI',
    color: '#1a1a2e',
    tone: 'violet',
    image: '/paranote-preview.png',
    description:
      'KI-gestützte Notizverwaltung, die automatisch Zusammenfassungen erstellt und Inhalte verknüpft. Als Co-Founder von der Idee bis zum Produkt entwickelt.',
    features: [
      'KI-Zusammenfassungen mit OpenAI',
      'Echtzeit-Kollaboration',
      'Smart-Tagging & Verknüpfungen',
      'REST API & Webhooks',
    ],
    liveUrl: 'https://paranote.de',
    repoUrl: 'https://github.com/piotrgosiewski/paranote',
  },
  {
    id: 'portfolio-site',
    verified: true,
    title: 'Portfolio Site',
    tag: 'Personal',
    tech: 'React · Framer Motion · Vite',
    color: '#533483',
    tone: 'amber',
    image: '/projects/portfolio-site.jpg',
    description:
      'Diese Seite — ein Bento-Grid-Portfolio mit KI-Chat, Kontaktformular und animierten Übergängen. Gebaut für Performance und Design.',
    features: [
      'Bento-Grid-Layout',
      'KI-Chat-Integration',
      'Framer Motion Animationen',
      'Dark/Light Theme',
    ],
    repoUrl: 'https://github.com/Stantheman227/bento_box_portfolio',
  },
  {
    id: 'bpm-trainer',
    verified: true,
    title: 'BPM Trainer',
    tag: 'App-Design',
    tech: 'React · Node.js · OpenAI',
    color: '#e94560',
    tone: 'rose',
    image: '/projects/bpm-trainer.jpg',
    imageDark: '/projects/bpm-trainer-dark.jpg',
    description:
      'Entwurf für einen KI-Lauf-Coach: Er liest Läufe und Schlaf aus Apple Health und beantwortet Trainingsfragen mit den eigenen Daten.',
    features: [
      'Coach-Chat mit eigenen Laufdaten',
      'Läufe mit Puls-Zonen',
      'Wochenplan vom Coach',
      'Heller und dunkler Modus',
    ],
  },
  {
    id: 'euromontec',
    verified: true,
    title: 'Euromontec',
    tag: 'Freelance',
    tech: 'Next.js · Tailwind · Vercel',
    color: '#16213e',
    tone: 'blue',
    image: '/projects/euromontec.jpg',
    description:
      'Unternehmenswebsite für Euromontec — einen Personaldienstleister spezialisiert auf Arbeitnehmerüberlassung und Personalvermittlung.',
    features: [
      'Responsives Design',
      'SEO-Optimierung',
      'Kontaktformular',
      'Schnelle Ladezeiten',
    ],
    liveUrl: 'https://euromontec.de',
  },
  {
    id: 'astgerecht',
    verified: true,
    title: 'Astgerecht',
    tag: 'Freelance',
    tech: 'Next.js · Tailwind · Vercel',
    color: '#0f3460',
    tone: 'green',
    image: '/projects/astgerecht.jpg',
    description:
      'Website für Astgerecht — Baumpflege in Hamburg. Fällung, Kronenschnitt und Baumkontrolle per Seilklettertechnik, mit Anfrage per Foto.',
    features: [
      'Anfrage mit Foto oder per WhatsApp',
      'Eigene Wege für Privat und Gewerbe',
      'Leistungsseiten von Fällung bis Baumkontrolle',
      'Qualifikationen verständlich erklärt',
    ],
    liveUrl: 'https://astgerecht.de',
  },
]

export const socials = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/piotr-gosiewski/' },
  { label: 'GitHub', url: 'https://github.com/Stantheman227' },
  { label: 'Instagram', url: 'https://www.instagram.com/itsstanagain/' },
  { label: 'Lichess', url: 'https://lichess.org/@/itsstanagain' },
  { label: 'Email', url: `mailto:${personalInfo.email}` },
] as const

export const suggestedQuestions = [
  'Wo arbeitet Piotr gerade?',
  'Zeig mir Piotrs Projekte',
  'Ist Piotr gerade verfügbar?',
] as const

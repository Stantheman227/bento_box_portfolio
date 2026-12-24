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

export type Project = {
  id: string
  // `verified: false` = placeholder entry. The chat agent only ever sees
  // verified projects, so it can't present placeholders as real work.
  verified: boolean
  title: string
  tag: string
  tech: string
  color: string
  image?: string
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
    id: 'omr-dashboard',
    verified: false,
    title: 'OMR Dashboard',
    tag: 'Internal',
    tech: 'Next.js · TypeScript · Tailwind',
    color: '#16213e',
    description:
      'Internes Analytics-Dashboard für OMR Education mit Echtzeit-KPIs, Nutzeranalysen und automatisierten Reports.',
    features: [
      'Echtzeit-KPI-Tracking',
      'Automatisierte Reports',
      'Rollenbasierter Zugang',
      'Dark Mode',
    ],
  },
  {
    id: 'ki-chatbot',
    verified: false,
    title: 'KI-Chatbot',
    tag: 'AI',
    tech: 'LangChain · Gemini · Vercel AI',
    color: '#0f3460',
    description:
      'Konversations-KI für Kundenservice mit RAG-Pipeline, kontextbezogenen Antworten und nahtloser Übergabe an menschliche Agenten.',
    features: [
      'RAG mit Vektordatenbank',
      'Multi-Turn-Konversation',
      'Streaming-Antworten',
      'Eskalation an Support',
    ],
  },
  {
    id: 'portfolio-site',
    verified: true,
    title: 'Portfolio Site',
    tag: 'Personal',
    tech: 'React · Framer Motion · Vite',
    color: '#533483',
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
    tag: 'AI',
    tech: 'React · Node.js · OpenAI',
    color: '#e94560',
    description:
      'KI-Coach, der auf Basis von Gesundheits- und Trainingsdaten personalisierte Trainingsempfehlungen gibt. Verbindet Wearable-Daten mit intelligenter Analyse.',
    features: [
      'KI-gestützte Trainingsanalyse',
      'Health- & Workout-Datenintegration',
      'Personalisierte Empfehlungen',
      'Echtzeit-Coaching',
    ],
    liveUrl: 'https://bpmtrainer.com',
  },
  {
    id: 'euromontec',
    verified: true,
    title: 'Euromontec',
    tag: 'Freelance',
    tech: 'Next.js · Tailwind · Vercel',
    color: '#16213e',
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
    id: 'rope-robin',
    verified: true,
    title: 'Rope Robin',
    tag: 'Freelance',
    tech: 'Next.js · Tailwind · Vercel',
    color: '#0f3460',
    description:
      'Website für Rope Robin — Hamburger Spezialisten für Industrieklettern und Baumpflege. Seilzugangstechnik als moderne Alternative zu Gerüsten.',
    features: [
      'Dienstleistungs-Showcase',
      'IRATA-Zertifizierung dargestellt',
      'Responsives Design',
      'Kontakt & Anfrage',
    ],
    liveUrl: 'https://roperobin.de',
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

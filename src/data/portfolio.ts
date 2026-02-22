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
  email: 'hello@piotr.dev',
} as const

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

export type Project = {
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
    repoUrl: 'https://github.com/piotrgosiewski/piotrgosiewski',
  },
  {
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
  { label: 'LinkedIn', url: 'https://linkedin.com/in/piotrgosiewski' },
  { label: 'GitHub', url: 'https://github.com/piotrgosiewski' },
  { label: 'Instagram', url: 'https://instagram.com/piotrgosiewski' },
  { label: 'Email', url: 'mailto:hello@piotr.dev' },
] as const

export const suggestedQuestions = [
  'Was sind Piotrs Stärken?',
  'Welche Projekte hat er gemacht?',
  'Ist er aktuell verfügbar?',
] as const

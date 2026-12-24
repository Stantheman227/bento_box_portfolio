# Piotr Gosiewski — Portfolio

> Developer & Agent Orchestrator | Hamburg, DE

Modern bento-grid portfolio with AI chat, built with React, TypeScript, and Framer Motion.

## Tech Stack

**Frontend**

- React 18 with TypeScript - Component-based UI with strict type safety
- Vite 6 - Lightning-fast development server and optimized production builds
- Tailwind CSS 3.4 - Utility-first styling with custom design system
- Framer Motion 11 - Smooth, physics-based animations with accessibility support

**AI Integration**

- Vercel AI SDK - Streaming chat interface with React hooks
- Google Gemini 2.0 Flash - Fast, cost-effective conversational AI

**Deployment**

- Vercel - Edge Runtime for low-latency API responses and global CDN distribution

## Features

- Responsive Bento Grid layout (mobile → tablet → desktop)
- AI-powered chat assistant (Google Gemini)
- Dark/Light theme: follows the system setting until the DARK / LIGHT toggle is used, then remembers that choice
- Smooth animations with reduced-motion support
- SEO optimized with OG tags, JSON-LD, sitemap

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

1. Clone the repository:

```bash
git clone https://github.com/piotrgosiewski/piotrgosiewski.git
cd piotrgosiewski
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` and add your Google Gemini API key:

```
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

4. Start the development server:

```bash
npm run dev
```

The site will be available at `http://localhost:5173`.

### Scripts

- `npm run dev` - Start Vite development server with hot module replacement
- `npm run build` - Build for production (TypeScript compilation + Vite bundling)
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint to check code quality

## Project Structure

```
piotrgosiewski/
├── api/                          # Vercel Serverless Functions
│   └── chat.ts                   # AI chat endpoint (Edge Runtime)
├── public/                       # Static assets
├── src/
│   ├── components/               # React components
│   │   ├── bento/               # Bento grid system
│   │   │   ├── BentoGrid.tsx    # Main grid container
│   │   │   ├── BentoCell.tsx    # Reusable cell wrapper
│   │   │   └── cells/           # Individual cell implementations
│   │   ├── layout/              # Layout components (Nav)
│   │   └── ui/                  # Reusable UI (ThemeToggle)
│   ├── contexts/                # React Context providers
│   │   └── ThemeContext.tsx     # Theme state management
│   ├── hooks/                   # Custom React hooks
│   │   ├── useTheme.ts          # Theme context hook
│   │   └── useReducedMotion.ts  # Accessibility hook
│   ├── lib/                     # Utility libraries
│   │   ├── animations.ts        # Framer Motion variants
│   │   └── utils.ts             # Tailwind class merger
│   ├── data/                    # Static data
│   │   └── portfolio.ts         # Portfolio content
│   ├── App.tsx                  # Main app component
│   └── main.tsx                 # React entry point
├── tailwind.config.ts           # Tailwind configuration
├── vite.config.ts               # Vite build configuration
└── vercel.json                  # Vercel deployment config
```

## Deployment

This project is configured for deployment on Vercel:

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Import the repository in Vercel
3. Add the `GOOGLE_GENERATIVE_AI_API_KEY` environment variable in Vercel project settings
4. Deploy

The Edge Runtime configuration in `vercel.json` ensures optimal performance for the AI chat endpoint with streaming responses.

## License

MIT

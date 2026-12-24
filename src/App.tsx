import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, LazyMotion, domAnimation } from 'framer-motion'
import {
  AtSign,
  BriefcaseBusiness,
  Layers,
  MessageCircle,
  Send,
  Workflow,
} from 'lucide-react'
import type { Project } from './data/portfolio'
import ProjectModal from './components/modal/ProjectModal'
import { ThemeProvider } from './contexts/ThemeContext'
import Nav from './components/layout/Nav'
import BentoGrid from './components/bento/BentoGrid'
import BentoCell from './components/bento/BentoCell'
import NameCell from './components/bento/cells/NameCell'
import StatsCell from './components/bento/cells/StatsCell'
import WeatherCell, { WEATHER_AREA } from './components/bento/cells/WeatherCell'
import AboutCell from './components/bento/cells/AboutCell'
import ProjectsCell from './components/bento/cells/ProjectsCell'
import SocialCell from './components/bento/cells/SocialCell'
import StatusCell from './components/bento/cells/StatusCell'

const ChatCell = lazy(() => import('./components/bento/cells/ChatCell'))

function ChatFallback() {
  return (
    <div className="flex h-full items-center justify-center">
      <span className="font-mono text-xs text-gray-500 dark:text-white/60">
        Lade KI-Assistent...
      </span>
    </div>
  )
}

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  return (
    <ThemeProvider>
      <LazyMotion features={domAnimation}>
        <Nav />
        <main>
          <BentoGrid>
            {/* Photo + name overlay */}
            <BentoCell
              as="section"
              area="name"
              ariaLabel="Profil und Name"
              className="group/photo min-h-[280px] p-0 md:min-h-[200px] lg:min-h-0"
            >
              <NameCell />
            </BentoCell>

            {/* Experience */}
            <BentoCell
              as="section"
              area="stats"
              ariaLabel="Berufserfahrung"
              icon={BriefcaseBusiness}
              iconDepth="mid"
              iconClassName="-bottom-[8%] -right-[4%] -rotate-12"
              className="tile-stats flex flex-col justify-between"
            >
              <StatsCell />
            </BentoCell>

            {/* Weather — a window onto Hamburg */}
            <BentoCell
              as="section"
              area={WEATHER_AREA}
              ariaLabel="Wetter in Hamburg"
              className="flex flex-col bg-[#161B22]"
            >
              <WeatherCell />
            </BentoCell>

            {/* Chat */}
            <BentoCell
              as="section"
              area="chat"
              ariaLabel="KI-Assistent"
              icon={MessageCircle}
              iconDepth="mid"
              iconClassName="-bottom-[3%] -right-[1%] h-[70%] max-h-52 rotate-[8deg]"
              className="tile-chat"
            >
              <Suspense fallback={<ChatFallback />}>
                <ChatCell />
              </Suspense>
            </BentoCell>

            {/* About — wide cell */}
            <BentoCell
              as="section"
              area="about"
              ariaLabel="Über mich"
              icon={Workflow}
              iconDepth="far"
              iconClassName="-bottom-[22%] right-[3%] -rotate-6"
              className="tile-about flex flex-col justify-end"
            >
              <AboutCell />
            </BentoCell>

            {/* Projects — tall cell */}
            <BentoCell
              as="section"
              area="projects"
              ariaLabel="Projekte"
              icon={Layers}
              iconDepth="far"
              iconClassName="-bottom-[2%] -right-[10%] rotate-12"
              className="tile-projects flex flex-col"
            >
              <ProjectsCell onProjectClick={setSelectedProject} />
            </BentoCell>

            {/* Social */}
            <BentoCell
              as="section"
              area="social"
              ariaLabel="Social Media"
              icon={AtSign}
              iconDepth="far"
              iconClassName="-right-[8%] top-[2%] -rotate-[14deg]"
              className="tile-social flex flex-col justify-between"
            >
              <SocialCell />
            </BentoCell>

            {/* Contact */}
            <BentoCell
              as="section"
              area="status"
              ariaLabel="Kontaktformular"
              icon={Send}
              iconDepth="near"
              iconClassName="right-[6%] top-[5%] -rotate-[18deg]"
              tone="light"
              className="tile-contact flex flex-col justify-between"
            >
              <StatusCell />
            </BentoCell>
          </BentoGrid>
          <AnimatePresence>
            {selectedProject && (
              <ProjectModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
              />
            )}
          </AnimatePresence>
        </main>
      </LazyMotion>
    </ThemeProvider>
  )
}

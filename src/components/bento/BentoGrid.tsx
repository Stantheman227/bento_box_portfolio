import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { gridStagger } from '../../lib/animations'
import { projects } from '../../data/portfolio'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { validateScenes } from './scenes'

if (import.meta.env.DEV) {
  for (const error of validateScenes(projects)) console.error(error)
}

interface BentoGridProps {
  children: ReactNode
}

export default function BentoGrid({ children }: BentoGridProps) {
  const reduced = useReducedMotion()

  return (
    // The spacing sits on a frame around the stage: the cells are placed in percent
    // of the stage, and those would count its own padding.
    <div className="min-h-0 px-4 py-6 md:px-[8vw] md:py-[5vh] lg:h-screen lg:px-[4vw] lg:py-[6vh] xl:px-[6vw] xl:py-[8vh] 2xl:px-[8vw] 2xl:py-[10vh]">
      <motion.div
        variants={gridStagger}
        initial={reduced ? 'visible' : 'hidden'}
        animate="visible"
        className="bento-grid lg:h-full"
      >
        {children}
      </motion.div>
    </div>
  )
}

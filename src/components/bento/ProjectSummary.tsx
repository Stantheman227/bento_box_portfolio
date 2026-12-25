import { projects } from '../../data/portfolio'
import { useScene } from './sceneContext'

/**
 * The content of the shown project in one piece, for screen readers. The role bubbles
 * stay silent: their order in the document matches no arrangement.
 */
export default function ProjectSummary() {
  const { shown } = useScene()
  const project = projects.find(({ id }) => id === shown)
  if (!project) return null

  return (
    <section className="sr-only" aria-label="Projekt">
      <h2>{project.title}</h2>
      <p>{project.description}</p>
      {project.outcome && <p>{project.outcome}</p>}
      <ul>
        {project.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <p>{project.tech}</p>
    </section>
  )
}

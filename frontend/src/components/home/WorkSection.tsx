import { PROJECT_CARDS, WORK_SECTION_CONTENT } from '../../constants/homeContent';
import { HOME_SECTION_IDS } from '../../constants/site';
import ProjectCard from './ProjectCard';

export default function WorkSection() {
  return (
    <section
      id={HOME_SECTION_IDS.work}
      className="home-section"
      aria-label={WORK_SECTION_CONTENT.accessibleLabel}
    >
      <div className="project-grid">
        {PROJECT_CARDS.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  );
}

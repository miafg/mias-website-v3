import { PROJECT_CARDS, WORK_SECTION_CONTENT } from '../../constants/homeContent';
import { HOME_SECTION_IDS } from '../../constants/site';
import ProjectCard from './ProjectCard';

export default function WorkSection() {
  return (
    <section id={HOME_SECTION_IDS.work} className="home-section" aria-labelledby="work-heading">
      <div className="section-heading">
        <h2 id="work-heading">{WORK_SECTION_CONTENT.heading}</h2>
        <p className="section-heading__subheading">{WORK_SECTION_CONTENT.subheading}</p>
      </div>
      <div className="project-grid">
        {PROJECT_CARDS.map((project) => (
          <ProjectCard key={project.number} project={project} />
        ))}
      </div>
    </section>
  );
}

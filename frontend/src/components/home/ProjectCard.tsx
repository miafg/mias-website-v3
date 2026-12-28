import { Link } from 'react-router-dom';
import type { ProjectCardContent } from '../../constants/homeContent';

export default function ProjectCard({ project }: { project: ProjectCardContent }) {
  const cardBody = (
    <>
      <div className={`notecard__tab project-card__tab tone-${project.tabTone}`} />
      <div className="notecard__body">
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__description">{project.description}</p>
        {project.link && <span className="project-card__link">{project.link.label} →</span>}
      </div>
    </>
  );

  if (!project.link) {
    return <div className="notecard notecard--dashed project-card">{cardBody}</div>;
  }

  return (
    <Link to={project.link.to} className="notecard project-card project-card--linked">
      {cardBody}
    </Link>
  );
}

import { Link, NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { HEADER_CALL_TO_ACTION, HEADER_SECTION_LINKS, SITE_NAME } from '../../constants/site';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner page-width">
        <Link to={ROUTES.home} className="site-wordmark">
          {SITE_NAME}
          <span className="accent">.</span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {HEADER_SECTION_LINKS.map((sectionLink) => (
            <Link key={sectionLink.label} to={sectionLink.to} className="site-nav__link">
              {sectionLink.label}
            </Link>
          ))}
          <NavLink
            to={HEADER_CALL_TO_ACTION.to}
            className={({ isActive }) =>
              `button ${isActive ? 'button--highlight' : 'button--dark'}`
            }
          >
            {HEADER_CALL_TO_ACTION.label}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

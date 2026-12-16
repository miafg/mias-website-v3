import { ABOUT_CONTENT, CONTACT_CONTENT } from '../../constants/homeContent';
import { HOME_SECTION_IDS } from '../../constants/site';

export default function AboutAndContactSection() {
  return (
    <div className="about-contact">
      <section
        id={HOME_SECTION_IDS.about}
        className="info-panel tone-rice"
        aria-labelledby="about-heading"
      >
        <h2 id="about-heading" className="info-panel__heading">
          {ABOUT_CONTENT.heading}
        </h2>
        <p className="info-panel__text">{ABOUT_CONTENT.biography}</p>
        {ABOUT_CONTENT.resumeUrl && (
          <a href={ABOUT_CONTENT.resumeUrl} className="text-link">
            Download résumé
          </a>
        )}
      </section>

      <section
        id={HOME_SECTION_IDS.contact}
        className="info-panel tone-salmon"
        aria-labelledby="contact-heading"
      >
        <h2 id="contact-heading" className="info-panel__heading">
          {CONTACT_CONTENT.heading}
        </h2>
        {CONTACT_CONTENT.emailAddress ? (
          <a href={`mailto:${CONTACT_CONTENT.emailAddress}`} className="info-panel__email">
            {CONTACT_CONTENT.emailAddress}
          </a>
        ) : (
          <p className="info-panel__email">{CONTACT_CONTENT.emailPlaceholder}</p>
        )}
        {CONTACT_CONTENT.profileLinks.length > 0 ? (
          <p className="info-panel__links">
            {CONTACT_CONTENT.profileLinks.map((profileLink) => (
              <a key={profileLink.url} href={profileLink.url} className="text-link">
                {profileLink.label}
              </a>
            ))}
          </p>
        ) : (
          <p className="info-panel__links">{CONTACT_CONTENT.profileLinksPlaceholder}</p>
        )}
      </section>
    </div>
  );
}

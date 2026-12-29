import { useState } from 'react';
import { CONTACT_CONTENT } from '../../constants/homeContent';
import { HOME_SECTION_IDS } from '../../constants/site';

export default function ContactSection() {
  const [isEmailRevealed, setIsEmailRevealed] = useState(false);
  const emailAddress = `${CONTACT_CONTENT.emailMailbox}@${CONTACT_CONTENT.emailDomain}`;

  return (
    <section
      id={HOME_SECTION_IDS.contact}
      className="info-panel tone-salmon"
      aria-labelledby="contact-heading"
    >
      <div className="info-panel__heading-row">
        <h2 id="contact-heading" className="info-panel__heading">
          {CONTACT_CONTENT.heading}
        </h2>
        {isEmailRevealed ? (
          <a href={`mailto:${emailAddress}`} className="info-panel__email">
            {emailAddress}
          </a>
        ) : (
          <button
            type="button"
            className="button button--dark"
            onClick={() => setIsEmailRevealed(true)}
          >
            {CONTACT_CONTENT.revealEmailLabel}
          </button>
        )}
        <p className="info-panel__links">
          {CONTACT_CONTENT.profileLinks.map((profileLink) => (
            <a
              key={profileLink.url}
              href={profileLink.url}
              className="text-link"
              target="_blank"
              rel="noreferrer"
            >
              {profileLink.label}
            </a>
          ))}
        </p>
      </div>
    </section>
  );
}

import { FOOTER_STRIPE_TONES, SITE_DOMAIN } from '../../constants/site';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__stripe" aria-hidden="true">
        {FOOTER_STRIPE_TONES.map((tone) => (
          <div key={tone} className={`tone-${tone}`} />
        ))}
      </div>
      <div className="site-footer__content">
        <div className="site-footer__inner page-width">
          <span>© {new Date().getFullYear()} Mia</span>
          <span>{SITE_DOMAIN}</span>
        </div>
      </div>
    </footer>
  );
}

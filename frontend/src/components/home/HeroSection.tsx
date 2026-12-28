import { HERO_CONTENT } from '../../constants/homeContent';

export default function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-headline">
      <div className="hero__text">
        <h1 id="hero-headline" className="hero__headline">
          {HERO_CONTENT.headline}
          <span className="accent">.</span>
        </h1>
        <p className="hero__introduction">{HERO_CONTENT.introduction}</p>
      </div>
      <div
        className="hero__photo tone-rice"
        role="img"
        aria-label={HERO_CONTENT.photoPlaceholderLabel}
      >
        <span className="hero__photo-label">{HERO_CONTENT.photoPlaceholderLabel}</span>
      </div>
    </section>
  );
}

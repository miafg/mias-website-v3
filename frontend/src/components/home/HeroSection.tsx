import { HERO_CONTENT } from '../../constants/homeContent';

export default function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-headline">
      <div className="hero__text">
        <h1 id="hero-headline" className="hero__headline">
          {HERO_CONTENT.headlineLines[0]}
          <br />
          {HERO_CONTENT.headlineLines[1]}
          <span className="accent">.</span>
        </h1>
        <p className="hero__introduction">{HERO_CONTENT.introduction}</p>
      </div>
      <img
        className="hero__photo"
        src={HERO_CONTENT.photo.source}
        alt={HERO_CONTENT.photo.description}
        width={1600}
        height={1200}
      />
    </section>
  );
}

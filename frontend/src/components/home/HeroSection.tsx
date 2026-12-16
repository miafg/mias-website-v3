import { Link } from 'react-router-dom';
import { HERO_CONTENT } from '../../constants/homeContent';
import RecipeCardStack from './RecipeCardStack';

export default function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-headline">
      <div className="hero__text">
        <span className="tag">{HERO_CONTENT.tagLabel}</span>
        <h1 id="hero-headline" className="hero__headline">
          {HERO_CONTENT.headline}
          <span className="accent">.</span>
        </h1>
        <p className="hero__introduction">{HERO_CONTENT.introduction}</p>
        <div className="hero__actions">
          <Link to={HERO_CONTENT.primaryAction.to} className="button button--primary button--large">
            {HERO_CONTENT.primaryAction.label}
            <span aria-hidden="true" className="button__arrow">
              →
            </span>
          </Link>
          <Link
            to={HERO_CONTENT.secondaryAction.to}
            className="button button--outline button--large"
          >
            {HERO_CONTENT.secondaryAction.label}
          </Link>
        </div>
      </div>
      <RecipeCardStack />
    </section>
  );
}

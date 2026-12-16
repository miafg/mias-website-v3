import { ABOUT_ME_RECIPE_CARD } from '../../constants/homeContent';

export default function RecipeCardStack() {
  return (
    <div className="recipe-stack">
      <div className="recipe-stack__backing recipe-stack__backing--back tone-salmon" />
      <div className="recipe-stack__backing recipe-stack__backing--middle tone-yolk" />
      <article className="recipe-card" aria-label="About Mia, written as a recipe card">
        <header className="recipe-card__header">
          <span className="recipe-card__title">{ABOUT_ME_RECIPE_CARD.title}</span>
          <span className="recipe-card__number label-text">{ABOUT_ME_RECIPE_CARD.cardNumber}</span>
        </header>
        <div className="recipe-card__ruled">
          <p className="recipe-card__facts">
            {ABOUT_ME_RECIPE_CARD.quickFacts.map((quickFact) => (
              <span key={quickFact.label}>
                <b>{quickFact.label}:</b> {quickFact.value}
              </span>
            ))}
          </p>
          <p className="recipe-card__heading label-text">Ingredients</p>
          <ul className="recipe-card__ingredients">
            {ABOUT_ME_RECIPE_CARD.ingredients.map((ingredient) => (
              <li key={ingredient}>{ingredient}</li>
            ))}
          </ul>
          <p className="recipe-card__heading label-text">Method</p>
          <p>{ABOUT_ME_RECIPE_CARD.method}</p>
        </div>
      </article>
    </div>
  );
}

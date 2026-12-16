import StepCard from './StepCard';

interface RecipeInputCardProps {
  recipeText: string;
  onRecipeTextChange: (recipeText: string) => void;
  onGetIngredients: () => void;
  onLoadExample: () => void;
  isReadingRecipe: boolean;
  errorMessage: string | null;
}

export default function RecipeInputCard({
  recipeText,
  onRecipeTextChange,
  onGetIngredients,
  onLoadExample,
  isReadingRecipe,
  errorMessage,
}: RecipeInputCardProps) {
  return (
    <StepCard stepNumber={1} title="Paste your recipe" tabTone="yolk">
      <div className="field">
        <label htmlFor="recipe-text" className="field__hint">
          The whole recipe or just the ingredients. Duplicate ingredients are combined for you.
        </label>
        <textarea
          id="recipe-text"
          className="input"
          rows={6}
          value={recipeText}
          onChange={(changeEvent) => onRecipeTextChange(changeEvent.target.value)}
          placeholder="2 cups all-purpose flour&#10;1 cup sugar&#10;…"
        />
      </div>
      <div className="button-row">
        <button
          type="button"
          className="button button--dark"
          disabled={isReadingRecipe || recipeText.trim() === ''}
          onClick={onGetIngredients}
        >
          {isReadingRecipe ? 'Reading recipe…' : 'Get ingredients'}
        </button>
        <button
          type="button"
          className="button button--outline"
          disabled={isReadingRecipe}
          onClick={onLoadExample}
        >
          Try an example
        </button>
      </div>
      {errorMessage && (
        <p className="field__error" role="alert">
          {errorMessage}
        </p>
      )}
    </StepCard>
  );
}

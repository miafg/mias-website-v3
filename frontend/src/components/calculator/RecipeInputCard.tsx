import StepCard from './StepCard';

interface RecipeInputCardProps {
  recipeText: string;
  onRecipeTextChange: (recipeText: string) => void;
  onLoadExample: () => void;
  statusMessage: string | null;
}

export default function RecipeInputCard({
  recipeText,
  onRecipeTextChange,
  onLoadExample,
  statusMessage,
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
        <button type="button" className="button button--dark" disabled>
          Read ingredients
        </button>
        <button type="button" className="button button--outline" onClick={onLoadExample}>
          Try an example
        </button>
        {statusMessage && (
          <span className="status-pill" role="status">
            {statusMessage}
          </span>
        )}
      </div>
      <p className="field__hint">
        Automatic reading is coming soon. For now, try the example or add ingredients below.
      </p>
    </StepCard>
  );
}

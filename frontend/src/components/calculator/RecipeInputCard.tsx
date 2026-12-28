import type { ClipboardEvent } from 'react';
import StepCard from './StepCard';

interface RecipeInputCardProps {
  recipeText: string;
  onRecipeTextChange: (recipeText: string) => void;
  onCalculateCosts: (recipeText: string) => void;
  onPasteIntoEmptyRecipe: (pastedRecipeText: string) => void;
  onLoadExample: () => void;
  isReadingRecipe: boolean;
  storeReminder: string | null;
  errorMessage: string | null;
}

export default function RecipeInputCard({
  recipeText,
  onRecipeTextChange,
  onCalculateCosts,
  onPasteIntoEmptyRecipe,
  onLoadExample,
  isReadingRecipe,
  storeReminder,
  errorMessage,
}: RecipeInputCardProps) {
  function handlePaste(pasteEvent: ClipboardEvent<HTMLTextAreaElement>) {
    const pastedRecipeText = pasteEvent.clipboardData.getData('text');
    if (recipeText.trim() === '' && pastedRecipeText.trim() !== '') {
      onPasteIntoEmptyRecipe(pastedRecipeText);
    }
  }

  return (
    <StepCard stepNumber={2} title="Paste your recipe" tabTone="yolk">
      <div className="field">
        <div className="recipe-input__label-row">
          <label htmlFor="recipe-text" className="field__hint">
            The whole recipe or just the ingredients. Duplicate ingredients are combined for you.
          </label>
          <button
            type="button"
            className="inline-button"
            disabled={isReadingRecipe}
            onClick={onLoadExample}
          >
            Try an example
          </button>
        </div>
        <textarea
          id="recipe-text"
          className="input"
          rows={6}
          value={recipeText}
          onChange={(changeEvent) => onRecipeTextChange(changeEvent.target.value)}
          onPaste={handlePaste}
          placeholder="2 cups all-purpose flour&#10;1 cup sugar&#10;…"
        />
      </div>
      <div className="button-row">
        <button
          type="button"
          className="button button--dark"
          disabled={isReadingRecipe || recipeText.trim() === ''}
          onClick={() => onCalculateCosts(recipeText)}
        >
          {isReadingRecipe ? (
            'Getting prices…'
          ) : (
            <>
              Next
              <span aria-hidden="true" className="button__arrow">
                →
              </span>
            </>
          )}
        </button>
      </div>
      {storeReminder && <p className="field__hint">{storeReminder}</p>}
      {errorMessage && (
        <p className="field__error" role="alert">
          {errorMessage}
        </p>
      )}
    </StepCard>
  );
}

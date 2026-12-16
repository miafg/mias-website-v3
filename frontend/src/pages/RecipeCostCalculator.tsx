import { useState } from 'react';
import BatchSettingsCard from '../components/calculator/BatchSettingsCard';
import CalculatorFaq from '../components/calculator/CalculatorFaq';
import IngredientTable from '../components/calculator/IngredientTable';
import MobileResultsBar from '../components/calculator/MobileResultsBar';
import RecipeInputCard from '../components/calculator/RecipeInputCard';
import ResultsCard from '../components/calculator/ResultsCard';
import { CALCULATOR_INTRO } from '../constants/calculator';
import {
  EXAMPLE_RECIPE_INGREDIENTS,
  EXAMPLE_RECIPE_NAME,
  EXAMPLE_RECIPE_TEXT,
} from '../constants/exampleRecipe';
import { useCostCalculator } from '../hooks/useCostCalculator';

export default function RecipeCostCalculator() {
  const calculator = useCostCalculator();
  const [recipeText, setRecipeText] = useState('');
  const [recipeStatusMessage, setRecipeStatusMessage] = useState<string | null>(null);

  function loadExampleRecipe() {
    setRecipeText(EXAMPLE_RECIPE_TEXT);
    calculator.replaceIngredients(EXAMPLE_RECIPE_INGREDIENTS);
    setRecipeStatusMessage(
      `✓ ${EXAMPLE_RECIPE_NAME}: ${EXAMPLE_RECIPE_INGREDIENTS.length} ingredients`,
    );
  }

  return (
    <div className="calculator page-width">
      <header className="calculator__intro">
        <span className="tag tone-salmon">{CALCULATOR_INTRO.tagLabel}</span>
        <h1>{CALCULATOR_INTRO.heading}</h1>
        <p className="calculator__description">{CALCULATOR_INTRO.description}</p>
      </header>

      <div className="calculator__layout">
        <div className="calculator__steps">
          <RecipeInputCard
            recipeText={recipeText}
            onRecipeTextChange={setRecipeText}
            onLoadExample={loadExampleRecipe}
            statusMessage={recipeStatusMessage}
          />
          <IngredientTable
            ingredients={calculator.ingredients}
            ingredientCostsById={calculator.ingredientCostsById}
            ingredientsCost={calculator.batchTotals.ingredientsCost}
            onUpdateIngredient={calculator.updateIngredient}
            onRemoveIngredient={calculator.removeIngredient}
            onAddIngredient={calculator.addEmptyIngredient}
          />
        </div>

        <aside id="results" className="calculator__summary">
          <BatchSettingsCard
            batchSettings={calculator.batchSettings}
            onChange={calculator.updateBatchSettings}
          />
          <ResultsCard
            batchTotals={calculator.batchTotals}
            markupPercent={calculator.batchSettings.markupPercent}
          />
        </aside>
      </div>

      <CalculatorFaq />
      <MobileResultsBar batchTotals={calculator.batchTotals} />
    </div>
  );
}

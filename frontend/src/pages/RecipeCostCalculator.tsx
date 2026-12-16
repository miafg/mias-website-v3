import { useRef, useState } from 'react';
import BatchSettingsCard from '../components/calculator/BatchSettingsCard';
import CalculatorFaq from '../components/calculator/CalculatorFaq';
import IngredientTable from '../components/calculator/IngredientTable';
import RecipeInputCard from '../components/calculator/RecipeInputCard';
import ResultsCard from '../components/calculator/ResultsCard';
import StickyResultsBar from '../components/calculator/StickyResultsBar';
import { CALCULATOR_INTRO } from '../constants/calculator';
import { EXAMPLE_RECIPE_INGREDIENTS, EXAMPLE_RECIPE_TEXT } from '../constants/exampleRecipe';
import { useCostCalculator } from '../hooks/useCostCalculator';
import { useIsElementOnScreen } from '../hooks/useIsElementOnScreen';

export default function RecipeCostCalculator() {
  const calculator = useCostCalculator();
  const [recipeText, setRecipeText] = useState('');
  const resultsSectionRef = useRef<HTMLDivElement>(null);
  const isResultsSectionOnScreen = useIsElementOnScreen(resultsSectionRef);

  function loadExampleRecipe() {
    setRecipeText(EXAMPLE_RECIPE_TEXT);
    calculator.replaceIngredients(EXAMPLE_RECIPE_INGREDIENTS);
  }

  return (
    <div className="calculator page-width">
      <header className="calculator__intro">
        <h1>{CALCULATOR_INTRO.heading}</h1>
        <p className="calculator__description">{CALCULATOR_INTRO.description}</p>
      </header>

      <div className="calculator__top-row">
        <RecipeInputCard
          recipeText={recipeText}
          onRecipeTextChange={setRecipeText}
          onLoadExample={loadExampleRecipe}
        />
        <BatchSettingsCard
          batchSettings={calculator.batchSettings}
          onChange={calculator.updateBatchSettings}
        />
      </div>

      <IngredientTable
        ingredients={calculator.ingredients}
        ingredientCostsById={calculator.ingredientCostsById}
        ingredientsCost={calculator.batchTotals.ingredientsCost}
        onUpdateIngredient={calculator.updateIngredient}
        onRemoveIngredient={calculator.removeIngredient}
        onAddIngredient={calculator.addEmptyIngredient}
      />

      <div id="results" ref={resultsSectionRef} className="calculator__results">
        <ResultsCard
          batchTotals={calculator.batchTotals}
          markupPercent={calculator.batchSettings.markupPercent}
        />
      </div>

      <CalculatorFaq />
      <StickyResultsBar batchTotals={calculator.batchTotals} isHidden={isResultsSectionOnScreen} />
    </div>
  );
}

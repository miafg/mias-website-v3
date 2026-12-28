import { useState } from 'react';
import CalculatorFaq from '../components/calculator/CalculatorFaq';
import CostsAndProfitCard from '../components/calculator/CostsAndProfitCard';
import IngredientTable from '../components/calculator/IngredientTable';
import RecipeInputCard from '../components/calculator/RecipeInputCard';
import ResultsCard from '../components/calculator/ResultsCard';
import StorePickerCard from '../components/calculator/StorePickerCard';
import {
  CALCULATOR_INTRO,
  INGREDIENT_TABLE_HEADING_ID,
  STORE_REMINDER_MESSAGE,
  STORE_ZIP_CODE_INPUT_ID,
} from '../constants/calculator';
import { EXAMPLE_RECIPE_TEXT } from '../constants/exampleRecipe';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { useCostCalculator } from '../hooks/useCostCalculator';
import { useIngredientWeights } from '../hooks/useIngredientWeights';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ApiRequestError, readRecipeIngredients } from '../lib/apiClient';
import { toIngredientRowInput } from '../lib/krogerProductSelection';
import type { IngredientRow, IngredientRowInput, SelectedKrogerStore } from '../types/calculator';

export default function RecipeCostCalculator() {
  const ingredientWeightsState = useIngredientWeights();
  const calculator = useCostCalculator(
    ingredientWeightsState.status === 'loaded' ? ingredientWeightsState.data.ingredientWeights : [],
  );
  const [recipeText, setRecipeText] = useState('');
  const [isReadingRecipe, setIsReadingRecipe] = useState(false);
  const [recipeErrorMessage, setRecipeErrorMessage] = useState<string | null>(null);
  const [isStoreReminderShown, setIsStoreReminderShown] = useState(false);
  const [selectedStore, setSelectedStore] = useLocalStorage<SelectedKrogerStore | null>(
    STORAGE_KEYS.selectedKrogerStore,
    null,
  );

  async function showIngredients(ingredientInputs: readonly IngredientRowInput[]) {
    const createdIngredients = calculator.replaceIngredients(ingredientInputs);
    if (selectedStore) {
      await calculator.lookUpKrogerPrices(createdIngredients, selectedStore.locationId);
    }
  }

  async function calculateCostsFromRecipe(recipeTextToRead: string, shouldMoveToNextStep = false) {
    setIsReadingRecipe(true);
    setRecipeErrorMessage(null);
    setIsStoreReminderShown(!selectedStore);
    if (!selectedStore) document.getElementById(STORE_ZIP_CODE_INPUT_ID)?.focus();
    try {
      const parsedRecipe = await readRecipeIngredients(recipeTextToRead);
      if (parsedRecipe.itemsPerBatch && !calculator.batchSettings.itemsPerBatch) {
        calculator.updateBatchSettings({ itemsPerBatch: String(parsedRecipe.itemsPerBatch) });
      }
      await showIngredients(parsedRecipe.ingredients.map(toIngredientRowInput));
      if (shouldMoveToNextStep && selectedStore) {
        document
          .getElementById(INGREDIENT_TABLE_HEADING_ID)
          ?.closest('section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (error) {
      setRecipeErrorMessage(
        error instanceof ApiRequestError ? error.message : "Couldn't read that recipe.",
      );
    } finally {
      setIsReadingRecipe(false);
    }
  }

  function calculateCostsAfterPaste(pastedRecipeText: string) {
    const isTableEmpty = calculator.ingredients.every(
      (ingredient) => ingredient.name.trim() === '',
    );
    if (selectedStore && isTableEmpty) void calculateCostsFromRecipe(pastedRecipeText);
  }

  function loadExampleRecipe() {
    setRecipeText(EXAMPLE_RECIPE_TEXT);
    setRecipeErrorMessage(null);
  }

  function changeStore(newStore: SelectedKrogerStore) {
    const isDifferentStore = newStore.locationId !== selectedStore?.locationId;
    setSelectedStore(newStore);
    setIsStoreReminderShown(false);
    if (isDifferentStore)
      void calculator.lookUpKrogerPrices(calculator.ingredients, newStore.locationId);
  }

  function lookUpPriceForIngredient(ingredient: IngredientRow) {
    if (selectedStore) void calculator.lookUpKrogerPrices([ingredient], selectedStore.locationId);
  }

  function handleIngredientNameEditFinished(ingredient: IngredientRow) {
    if (ingredient.krogerLookupStatus === 'not-searched') lookUpPriceForIngredient(ingredient);
  }

  return (
    <div className="calculator page-width">
      <header className="calculator__intro">
        <h1>{CALCULATOR_INTRO.heading}</h1>
        <p className="calculator__description">{CALCULATOR_INTRO.description}</p>
      </header>

      <StorePickerCard selectedStore={selectedStore} onSelectStore={changeStore} />
      <RecipeInputCard
        recipeText={recipeText}
        onRecipeTextChange={setRecipeText}
        onCalculateCosts={(recipeTextToRead) => calculateCostsFromRecipe(recipeTextToRead, true)}
        onPasteIntoEmptyRecipe={calculateCostsAfterPaste}
        onLoadExample={loadExampleRecipe}
        isReadingRecipe={isReadingRecipe}
        storeReminder={isStoreReminderShown ? STORE_REMINDER_MESSAGE : null}
        errorMessage={recipeErrorMessage}
      />

      <IngredientTable
        ingredients={calculator.ingredients}
        isGettingPrices={calculator.isGettingPrices}
        ingredientCostsById={calculator.ingredientCostsById}
        ingredientsCost={calculator.batchTotals.ingredientsCost}
        isStoreSelected={selectedStore !== null}
        onUpdateIngredient={calculator.updateIngredient}
        onIngredientNameEditFinished={handleIngredientNameEditFinished}
        onSelectKrogerProduct={calculator.chooseKrogerProduct}
        onRestoreKrogerPrice={calculator.restoreKrogerPriceFor}
        onRetryPriceLookup={lookUpPriceForIngredient}
        onRemoveIngredient={calculator.removeIngredient}
        onAddIngredient={calculator.addEmptyIngredient}
      />

      <div id="results" className="calculator__results">
        <CostsAndProfitCard
          batchSettings={calculator.batchSettings}
          onChange={calculator.updateBatchSettings}
        />
        <ResultsCard
          batchTotals={calculator.batchTotals}
          markupPercent={calculator.batchSettings.markupPercent}
        />
      </div>

      <CalculatorFaq />
    </div>
  );
}

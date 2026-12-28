import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { IngredientWeightReference } from '../../../shared/ingredientWeightTypes';
import {
  INGREDIENT_WEIGHT_CATEGORY_ORDER,
  INGREDIENT_WEIGHTS_PAGE,
} from '../constants/ingredientWeightsPage';
import { ROUTES } from '../constants/routes';
import { useIngredientWeights } from '../hooks/useIngredientWeights';
import {
  calculateGramsPerCup,
  formatReferenceGrams,
  formatReferenceOunces,
  formatReferenceVolume,
} from '../lib/formatMeasure';

function matchesSearch(ingredientWeight: IngredientWeightReference, searchText: string): boolean {
  const searchableText = [ingredientWeight.ingredient, ...ingredientWeight.matchPhrases]
    .join(' ')
    .toLowerCase();
  return searchText
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((searchWord) => searchableText.includes(searchWord));
}

export default function IngredientWeights() {
  const ingredientWeightsState = useIngredientWeights();
  const [searchText, setSearchText] = useState('');

  const matchingIngredientWeights =
    ingredientWeightsState.status === 'loaded'
      ? ingredientWeightsState.data.ingredientWeights.filter((ingredientWeight) =>
          matchesSearch(ingredientWeight, searchText),
        )
      : [];

  return (
    <div className="weights-page page-width">
      <header className="weights-page__intro">
        <h1>{INGREDIENT_WEIGHTS_PAGE.heading}</h1>
        <p className="weights-page__description">{INGREDIENT_WEIGHTS_PAGE.description}</p>
        {ingredientWeightsState.status === 'loaded' && (
          <p className="weights-page__source">
            Source:{' '}
            <a href={ingredientWeightsState.data.source.url} target="_blank" rel="noreferrer">
              {ingredientWeightsState.data.source.name}
            </a>
            . {INGREDIENT_WEIGHTS_PAGE.measuringNote}
          </p>
        )}
      </header>

      <div className="field weights-page__search">
        <label htmlFor="ingredient-search" className="field__label">
          {INGREDIENT_WEIGHTS_PAGE.searchLabel}
        </label>
        <input
          id="ingredient-search"
          className="input"
          type="search"
          placeholder={INGREDIENT_WEIGHTS_PAGE.searchPlaceholder}
          value={searchText}
          onChange={(changeEvent) => setSearchText(changeEvent.target.value)}
        />
      </div>

      {ingredientWeightsState.status === 'loading' && <p className="field__hint">Loading…</p>}
      {ingredientWeightsState.status === 'failed' && (
        <p className="field__error" role="alert">
          {INGREDIENT_WEIGHTS_PAGE.loadFailedMessage}
        </p>
      )}
      {ingredientWeightsState.status === 'loaded' && matchingIngredientWeights.length === 0 && (
        <p className="empty-state">{INGREDIENT_WEIGHTS_PAGE.noResultsMessage}</p>
      )}

      {INGREDIENT_WEIGHT_CATEGORY_ORDER.map((category) => {
        const categoryIngredientWeights = matchingIngredientWeights.filter(
          (ingredientWeight) => ingredientWeight.category === category,
        );
        if (categoryIngredientWeights.length === 0) return null;
        return (
          <section key={category} className="notecard weights-page__group" aria-label={category}>
            <h2 className="notecard__tab tone-rice weights-page__group-heading">{category}</h2>
            <div className="table-scroll">
              <table className="weights-table">
                <thead>
                  <tr>
                    <th scope="col" className="weights-table__ingredient-column">
                      Ingredient
                    </th>
                    <th scope="col">Volume</th>
                    <th scope="col">Grams</th>
                    <th scope="col">Ounces</th>
                    <th scope="col" className="weights-table__per-cup">
                      Per cup
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categoryIngredientWeights.map((ingredientWeight) => {
                    const gramsPerCup = calculateGramsPerCup(ingredientWeight);
                    return (
                      <tr key={ingredientWeight.ingredient}>
                        <th scope="row">{ingredientWeight.ingredient}</th>
                        <td>{formatReferenceVolume(ingredientWeight)}</td>
                        <td className="weights-table__grams">
                          {formatReferenceGrams(ingredientWeight)}
                        </td>
                        <td>{formatReferenceOunces(ingredientWeight)}</td>
                        <td className="weights-table__per-cup">
                          {gramsPerCup === null ? '—' : `${gramsPerCup} g`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <p className="weights-page__footer">
        Pricing a recipe? The <Link to={ROUTES.recipeCost}>recipe cost calculator</Link> uses these
        weights automatically.
      </p>
    </div>
  );
}

import { formatCurrency } from '../../lib/formatCurrency';
import type { IngredientCost, IngredientRow, IngredientRowInput } from '../../types/calculator';
import IngredientTableRow from './IngredientTableRow';
import StepCard from './StepCard';

interface IngredientTableProps {
  ingredients: readonly IngredientRow[];
  isGettingPrices: boolean;
  ingredientCostsById: ReadonlyMap<string, IngredientCost>;
  ingredientsCost: number;
  isStoreSelected: boolean;
  onUpdateIngredient: (ingredientId: string, changes: Partial<IngredientRowInput>) => void;
  onIngredientNameEditFinished: (ingredient: IngredientRow) => void;
  onSelectKrogerProduct: (ingredientId: string, productId: string | null) => void;
  onRestoreKrogerPrice: (ingredientId: string) => void;
  onRetryPriceLookup: (ingredient: IngredientRow) => void;
  onRemoveIngredient: (ingredientId: string) => void;
  onAddIngredient: () => void;
}

export default function IngredientTable({
  ingredients,
  isGettingPrices,
  ingredientCostsById,
  ingredientsCost,
  isStoreSelected,
  onUpdateIngredient,
  onIngredientNameEditFinished,
  onSelectKrogerProduct,
  onRestoreKrogerPrice,
  onRetryPriceLookup,
  onRemoveIngredient,
  onAddIngredient,
}: IngredientTableProps) {
  return (
    <StepCard
      stepNumber={3}
      title="Check ingredients & prices"
      tabTone="salmon"
      headerAction={
        <button
          type="button"
          className="button button--outline button--small"
          onClick={onAddIngredient}
        >
          + Add ingredient
        </button>
      }
    >
      {isGettingPrices ? (
        <p className="empty-state" role="status">
          Getting prices for {ingredients.length} ingredients…
        </p>
      ) : ingredients.length === 0 ? (
        <p className="empty-state">
          No ingredients yet. Paste a recipe and click Get ingredient prices, try the example, or
          add ingredients by hand.
        </p>
      ) : (
        <div className="table-scroll">
          <table className="ingredient-table">
            <thead>
              <tr>
                <th scope="col">Ingredient &amp; Kroger product</th>
                <th scope="col">Amount used</th>
                <th scope="col">Package size</th>
                <th scope="col">Package price</th>
                <th scope="col" className="ingredient-table__cost">
                  Cost
                </th>
                <th scope="col">
                  <span className="visually-hidden">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ingredient) => (
                <IngredientTableRow
                  key={ingredient.id}
                  ingredient={ingredient}
                  ingredientCost={ingredientCostsById.get(ingredient.id)}
                  isStoreSelected={isStoreSelected}
                  onChange={(changes) => onUpdateIngredient(ingredient.id, changes)}
                  onNameEditFinished={() => onIngredientNameEditFinished(ingredient)}
                  onSelectProduct={(productId) => onSelectKrogerProduct(ingredient.id, productId)}
                  onRestoreKrogerPrice={() => onRestoreKrogerPrice(ingredient.id)}
                  onRetryPriceLookup={() => onRetryPriceLookup(ingredient)}
                  onRemove={() => onRemoveIngredient(ingredient.id)}
                />
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={4}>
                  Ingredients total
                </th>
                <td className="ingredient-table__cost ingredient-table__total">
                  {formatCurrency(ingredientsCost)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </StepCard>
  );
}

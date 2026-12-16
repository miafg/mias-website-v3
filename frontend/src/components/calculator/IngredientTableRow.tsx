import {
  INGREDIENT_COST_PROBLEM_DESCRIPTIONS,
  INGREDIENT_COST_PROBLEM_LABELS,
} from '../../constants/calculator';
import { formatCurrency } from '../../lib/formatCurrency';
import { isWeightNeededToCompare } from '../../lib/ingredientWeight';
import { findSelectedKrogerProduct } from '../../lib/krogerProductSelection';
import type { IngredientCost, IngredientRow, IngredientRowInput } from '../../types/calculator';
import KrogerProductPicker from './KrogerProductPicker';
import UnitSelect from './UnitSelect';

interface IngredientTableRowProps {
  ingredient: IngredientRow;
  ingredientCost: IngredientCost | undefined;
  isStoreSelected: boolean;
  onChange: (changes: Partial<IngredientRowInput>) => void;
  onNameEditFinished: () => void;
  onSelectProduct: (productId: string | null) => void;
  onRestoreKrogerPrice: () => void;
  onRetryPriceLookup: () => void;
  onRemove: () => void;
}

export default function IngredientTableRow({
  ingredient,
  ingredientCost,
  isStoreSelected,
  onChange,
  onNameEditFinished,
  onSelectProduct,
  onRestoreKrogerPrice,
  onRetryPriceLookup,
  onRemove,
}: IngredientTableRowProps) {
  const ingredientLabel = ingredient.name || 'this ingredient';
  const isComparedByWeight = isWeightNeededToCompare(ingredient.unit, ingredient.packageUnit);
  const costProblem = ingredientCost?.status === 'unpriced' ? ingredientCost.problem : null;
  const selectedKrogerProduct = findSelectedKrogerProduct(ingredient);
  const isShowingUserPrice = ingredient.isPriceEnteredByUser && selectedKrogerProduct !== null;

  return (
    <tr>
      <th scope="row">
        <div className="ingredient-table__name-cell">
          <input
            className="input ingredient-table__name"
            aria-label="Ingredient name"
            value={ingredient.name}
            placeholder="Ingredient"
            onChange={(changeEvent) => onChange({ name: changeEvent.target.value })}
            onBlur={onNameEditFinished}
          />
          <KrogerProductPicker
            ingredient={ingredient}
            ingredientLabel={ingredientLabel}
            isStoreSelected={isStoreSelected}
            onSelectProduct={onSelectProduct}
            onRetry={onRetryPriceLookup}
          />
        </div>
      </th>
      <td>
        <div className="quantity-input">
          <input
            className="input input--number"
            inputMode="decimal"
            aria-label={`Amount of ${ingredientLabel} used`}
            value={ingredient.amount}
            onChange={(changeEvent) => onChange({ amount: changeEvent.target.value })}
          />
          <UnitSelect
            value={ingredient.unit}
            accessibleLabel={`Unit for ${ingredientLabel} amount`}
            onChange={(unit) => onChange({ unit })}
          />
          {isComparedByWeight && (
            <span className="weight-equivalent">
              <span aria-hidden="true">≈</span>
              <input
                className="input input--number input--grams"
                inputMode="decimal"
                aria-label={`Weight of ${ingredientLabel} used, in grams`}
                value={ingredient.estimatedGrams}
                onChange={(changeEvent) => onChange({ estimatedGrams: changeEvent.target.value })}
              />
              <span aria-hidden="true">g</span>
            </span>
          )}
        </div>
      </td>
      <td>
        <div className="quantity-input">
          <input
            className="input input--number"
            inputMode="decimal"
            aria-label={`Package size for ${ingredientLabel}`}
            value={ingredient.packageSize}
            onChange={(changeEvent) => onChange({ packageSize: changeEvent.target.value })}
          />
          <UnitSelect
            value={ingredient.packageUnit}
            accessibleLabel={`Package unit for ${ingredientLabel}`}
            onChange={(packageUnit) => onChange({ packageUnit })}
          />
        </div>
      </td>
      <td>
        <div className="price-input">
          <span aria-hidden="true">$</span>
          <input
            className={`input input--number${isShowingUserPrice ? ' input--edited' : ''}`}
            inputMode="decimal"
            aria-label={`Package price for ${ingredientLabel}`}
            placeholder="0.00"
            value={ingredient.packagePrice}
            onChange={(changeEvent) => onChange({ packagePrice: changeEvent.target.value })}
          />
        </div>
        {isShowingUserPrice && (
          <p className="price-note">
            Your price ·{' '}
            <button type="button" className="inline-button" onClick={onRestoreKrogerPrice}>
              use Kroger's
            </button>
          </p>
        )}
        {!isShowingUserPrice && selectedKrogerProduct?.isOnSale && (
          <p className="price-note price-note--sale">
            Sale · reg. {formatCurrency(selectedKrogerProduct.regularPrice)}
          </p>
        )}
      </td>
      <td className="ingredient-table__cost">
        {ingredientCost?.status === 'priced'
          ? formatCurrency(ingredientCost.cost)
          : costProblem && (
              <span
                className="ingredient-table__problem"
                title={INGREDIENT_COST_PROBLEM_DESCRIPTIONS[costProblem]}
              >
                {INGREDIENT_COST_PROBLEM_LABELS[costProblem]}
                <span className="visually-hidden">
                  : {INGREDIENT_COST_PROBLEM_DESCRIPTIONS[costProblem]}
                </span>
              </span>
            )}
      </td>
      <td className="ingredient-table__remove">
        <button
          type="button"
          className="icon-button"
          aria-label={`Remove ${ingredientLabel}`}
          onClick={onRemove}
        >
          ×
        </button>
      </td>
    </tr>
  );
}

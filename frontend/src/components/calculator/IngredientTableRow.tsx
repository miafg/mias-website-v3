import {
  FIELDS_NEEDING_INFO_BY_PROBLEM,
  NUMBER_FIELDS_NEEDED_FOR_COST,
  INGREDIENT_COST_PROBLEM_DESCRIPTIONS,
  type IngredientRowField,
  INGREDIENT_COST_PROBLEM_LABELS,
} from '../../constants/calculator';
import { formatCurrency } from '../../lib/formatCurrency';
import { parsePositiveNumber } from '../../lib/numberInput';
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
  const costProblem = ingredientCost?.status === 'unpriced' ? ingredientCost.problem : null;
  const selectedKrogerProduct = findSelectedKrogerProduct(ingredient);
  const isShowingUserPrice = ingredient.isPriceEnteredByUser && selectedKrogerProduct !== null;
  const emptyNumberFields = NUMBER_FIELDS_NEEDED_FOR_COST.filter(
    (field) => parsePositiveNumber(ingredient[field]) === null,
  );
  const fieldsNeedingInfo =
    costProblem && ingredient.name.trim() !== ''
      ? [...emptyNumberFields, ...FIELDS_NEEDING_INFO_BY_PROBLEM[costProblem]]
      : [];
  const isMissingInfo = (field: IngredientRowField) => fieldsNeedingInfo.includes(field);
  const missingInfoClass = (field: IngredientRowField) =>
    isMissingInfo(field) ? ' input--missing-info' : '';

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
            className={`input input--number${missingInfoClass('amount')}`}
            inputMode="decimal"
            aria-label={`Amount of ${ingredientLabel} used`}
            aria-invalid={isMissingInfo('amount') || undefined}
            value={ingredient.amount}
            onChange={(changeEvent) => onChange({ amount: changeEvent.target.value })}
          />
          <UnitSelect
            value={ingredient.unit}
            accessibleLabel={`Unit for ${ingredientLabel} amount`}
            isMissingInfo={isMissingInfo('amountUnit')}
            onChange={(unit) => onChange({ unit })}
          />
        </div>
      </td>
      <td>
        <div className="quantity-input">
          <input
            className={`input input--number${missingInfoClass('packageSize')}`}
            inputMode="decimal"
            aria-label={`Package size for ${ingredientLabel}`}
            aria-invalid={isMissingInfo('packageSize') || undefined}
            value={ingredient.packageSize}
            onChange={(changeEvent) => onChange({ packageSize: changeEvent.target.value })}
          />
          <UnitSelect
            value={ingredient.packageUnit}
            accessibleLabel={`Package unit for ${ingredientLabel}`}
            isMissingInfo={isMissingInfo('packageUnit')}
            onChange={(packageUnit) => onChange({ packageUnit })}
          />
        </div>
      </td>
      <td>
        <div className="price-input">
          <span aria-hidden="true">$</span>
          <input
            className={`input input--number${isShowingUserPrice ? ' input--edited' : ''}${missingInfoClass('packagePrice')}`}
            inputMode="decimal"
            aria-label={`Package price for ${ingredientLabel}`}
            aria-invalid={isMissingInfo('packagePrice') || undefined}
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

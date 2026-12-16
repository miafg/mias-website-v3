import {
  INGREDIENT_COST_PROBLEM_DESCRIPTIONS,
  INGREDIENT_COST_PROBLEM_LABELS,
} from '../../constants/calculator';
import { formatCurrency } from '../../lib/formatCurrency';
import { isWeightNeededToCompare } from '../../lib/ingredientWeight';
import type { IngredientCost, IngredientRow, IngredientRowInput } from '../../types/calculator';
import UnitSelect from './UnitSelect';

interface IngredientTableRowProps {
  ingredient: IngredientRow;
  ingredientCost: IngredientCost | undefined;
  onChange: (changes: Partial<IngredientRowInput>) => void;
  onRemove: () => void;
}

export default function IngredientTableRow({
  ingredient,
  ingredientCost,
  onChange,
  onRemove,
}: IngredientTableRowProps) {
  const ingredientLabel = ingredient.name || 'this ingredient';
  const isComparedByWeight = isWeightNeededToCompare(ingredient.unit, ingredient.packageUnit);
  const costProblem = ingredientCost?.status === 'unpriced' ? ingredientCost.problem : null;

  return (
    <tr>
      <th scope="row">
        <input
          className="input ingredient-table__name"
          aria-label="Ingredient name"
          value={ingredient.name}
          placeholder="Ingredient"
          onChange={(changeEvent) => onChange({ name: changeEvent.target.value })}
        />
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
            className="input input--number"
            inputMode="decimal"
            aria-label={`Package price for ${ingredientLabel}`}
            placeholder="0.00"
            value={ingredient.packagePrice}
            onChange={(changeEvent) => onChange({ packagePrice: changeEvent.target.value })}
          />
        </div>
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

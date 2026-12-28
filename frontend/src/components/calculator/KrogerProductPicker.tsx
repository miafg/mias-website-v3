import { describeKrogerProduct } from '../../lib/krogerProductSelection';
import type { IngredientRow } from '../../types/calculator';

interface KrogerProductPickerProps {
  ingredient: IngredientRow;
  ingredientLabel: string;
  isStoreSelected: boolean;
  onSelectProduct: (productId: string | null) => void;
  onRetry: () => void;
}

const NO_PRODUCT_VALUE = '';

export default function KrogerProductPicker({
  ingredient,
  ingredientLabel,
  isStoreSelected,
  onSelectProduct,
  onRetry,
}: KrogerProductPickerProps) {
  if (ingredient.krogerLookupStatus === 'searching') {
    return <p className="product-picker__status">Finding Kroger prices…</p>;
  }
  if (ingredient.krogerLookupStatus === 'failed') {
    return (
      <p className="product-picker__status product-picker__status--problem">
        Couldn't load prices ·{' '}
        <button type="button" className="inline-button" onClick={onRetry}>
          Try again
        </button>
      </p>
    );
  }
  if (ingredient.krogerLookupStatus === 'no-match') {
    return <p className="product-picker__status">No Kroger match. Enter a price yourself.</p>;
  }
  if (ingredient.krogerProducts.length === 0) {
    return isStoreSelected ? null : (
      <p className="product-picker__status">Pick a store to see Kroger prices.</p>
    );
  }

  return (
    <select
      className="input product-picker__select"
      aria-label={`Kroger product for ${ingredientLabel}`}
      value={ingredient.selectedKrogerProductId ?? NO_PRODUCT_VALUE}
      onChange={(changeEvent) => onSelectProduct(changeEvent.target.value || null)}
    >
      <option value={NO_PRODUCT_VALUE}>None: I'll enter my own price</option>
      {ingredient.krogerProducts.map((product) => (
        <option key={product.productId} value={product.productId}>
          {describeKrogerProduct(product)}
        </option>
      ))}
    </select>
  );
}

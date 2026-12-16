import { formatCurrency } from '../../lib/formatCurrency';
import type { BatchTotals } from '../../types/calculator';

interface ResultsCardProps {
  batchTotals: BatchTotals;
  markupPercent: number;
}

export default function ResultsCard({ batchTotals, markupPercent }: ResultsCardProps) {
  const unpricedCount = batchTotals.unpricedIngredientCount;

  return (
    <section className="results-card" aria-labelledby="results-heading" aria-live="polite">
      <div className="results-card__headline">
        <h2 id="results-heading" className="results-card__label">
          Break-even price
        </h2>
        <p className="results-card__price">
          <span className="results-card__amount">
            {formatCurrency(batchTotals.breakEvenPerItem)}
          </span>
          <span className="results-card__unit">per item</span>
        </p>
        {batchTotals.breakEvenPerItem === null && (
          <p className="results-card__hint">Add items per batch to see the price per item.</p>
        )}

        <div className="results-card__sell-price">
          <span>Sell at · {markupPercent}% markup</span>
          <span className="results-card__sell-price-amount">
            {formatCurrency(batchTotals.sellPricePerItem)} / item
          </span>
        </div>
      </div>

      <div className="results-card__details">
        <dl className="results-card__breakdown">
          <div>
            <dt>Ingredients</dt>
            <dd>{formatCurrency(batchTotals.ingredientsCost)}</dd>
          </div>
          <div>
            <dt>Labor</dt>
            <dd>{formatCurrency(batchTotals.laborCost)}</dd>
          </div>
          <div>
            <dt>Overhead</dt>
            <dd>{formatCurrency(batchTotals.overheadCost)}</dd>
          </div>
          <div className="results-card__total">
            <dt>Batch total</dt>
            <dd>{formatCurrency(batchTotals.batchTotal)}</dd>
          </div>
          <div>
            <dt>Profit per item</dt>
            <dd>{formatCurrency(batchTotals.profitPerItem)}</dd>
          </div>
        </dl>

        {unpricedCount > 0 && (
          <p className="results-card__notice">
            {unpricedCount} {unpricedCount === 1 ? "ingredient isn't" : "ingredients aren't"} priced
            yet and {unpricedCount === 1 ? "isn't" : "aren't"} counted.
          </p>
        )}
      </div>
    </section>
  );
}

import { formatCurrency } from '../../lib/formatCurrency';
import type { BatchTotals } from '../../types/calculator';

interface ResultsCardProps {
  batchTotals: BatchTotals;
  markupPercent: number;
}

export default function ResultsCard({ batchTotals, markupPercent }: ResultsCardProps) {
  const unpricedCount = batchTotals.unpricedIngredientCount;
  const pricesPerItem = [
    { label: 'Break-even price', amount: batchTotals.breakEvenPerItem },
    { label: `Sell at · ${markupPercent}% markup`, amount: batchTotals.sellPricePerItem },
  ];

  return (
    <section className="results-card" aria-labelledby="results-heading" aria-live="polite">
      <h2 id="results-heading" className="visually-hidden">
        Your prices per item
      </h2>

      <dl className="results-card__prices">
        {pricesPerItem.map((pricePerItem) => (
          <div key={pricePerItem.label} className="results-card__price">
            <dt className="results-card__price-label">{pricePerItem.label}</dt>
            <dd className="results-card__price-pill">
              <span className="results-card__price-amount">
                {formatCurrency(pricePerItem.amount)}
              </span>
              <span className="results-card__price-unit">/ item</span>
            </dd>
          </div>
        ))}
      </dl>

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
          <div>
            <dt>Batch profit</dt>
            <dd>{formatCurrency(batchTotals.batchProfit)}</dd>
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

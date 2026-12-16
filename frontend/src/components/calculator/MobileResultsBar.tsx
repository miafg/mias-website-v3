import { formatCurrency } from '../../lib/formatCurrency';
import type { BatchTotals } from '../../types/calculator';

export default function MobileResultsBar({ batchTotals }: { batchTotals: BatchTotals }) {
  return (
    <a href="#results" className="mobile-results-bar">
      <span>
        <span className="mobile-results-bar__label">Break-even</span>
        {batchTotals.breakEvenPerItem === null ? (
          <span className="mobile-results-bar__unit">Set items per batch</span>
        ) : (
          <>
            <span className="mobile-results-bar__amount">
              {formatCurrency(batchTotals.breakEvenPerItem)}
            </span>
            <span className="mobile-results-bar__unit"> / item</span>
          </>
        )}
      </span>
      <span className="mobile-results-bar__link">Details ↓</span>
    </a>
  );
}

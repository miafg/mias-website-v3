import { formatCurrency } from '../../lib/formatCurrency';
import type { BatchTotals } from '../../types/calculator';

interface StickyResultsBarProps {
  batchTotals: BatchTotals;
  isHidden: boolean;
}

export default function StickyResultsBar({ batchTotals, isHidden }: StickyResultsBarProps) {
  return (
    <a
      href="#results"
      className={`sticky-results-bar${isHidden ? ' sticky-results-bar--hidden' : ''}`}
      aria-hidden={isHidden}
      tabIndex={isHidden ? -1 : undefined}
    >
      <span>
        <span className="sticky-results-bar__label">Break-even</span>
        {batchTotals.breakEvenPerItem === null ? (
          <span className="sticky-results-bar__unit">Set items per batch</span>
        ) : (
          <>
            <span className="sticky-results-bar__amount">
              {formatCurrency(batchTotals.breakEvenPerItem)}
            </span>
            <span className="sticky-results-bar__unit"> / item</span>
          </>
        )}
      </span>
      <span className="sticky-results-bar__link">See results ↓</span>
    </a>
  );
}

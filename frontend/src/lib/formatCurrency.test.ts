import { describe, expect, it } from 'vitest';
import { formatCurrency } from './formatCurrency';

describe('formatCurrency', () => {
  it('formats dollars with cents', () => {
    expect(formatCurrency(3.5)).toBe('$3.50');
    expect(formatCurrency(1234.567)).toBe('$1,234.57');
  });

  it('shows tiny costs as less than a cent instead of $0.00', () => {
    expect(formatCurrency(0.004)).toBe('<$0.01');
  });

  it('shows zero dollars when there is no value yet', () => {
    expect(formatCurrency(null)).toBe('$0.00');
  });
});

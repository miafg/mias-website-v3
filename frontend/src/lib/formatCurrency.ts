const dollarFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatCurrency(amountInDollars: number | null): string {
  if (amountInDollars === null) return '—';
  if (amountInDollars > 0 && amountInDollars < 0.01) return '<$0.01';
  return dollarFormatter.format(amountInDollars);
}

export function parsePositiveNumber(inputText: string): number | null {
  const cleanedText = inputText.replace(/[$,%\s]/g, '');
  if (cleanedText === '') return null;
  const parsedNumber = Number(cleanedText);
  return Number.isFinite(parsedNumber) && parsedNumber >= 0 ? parsedNumber : null;
}

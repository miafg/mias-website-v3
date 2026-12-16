import { UNIT_DEFINITIONS, type UnitName } from '../../../shared/units';

export type ConversionResult =
  | { status: 'converted'; quantity: number }
  | { status: 'needs-weight-estimate' }
  | { status: 'incompatible-units' };

export function convertQuantity(
  quantity: number,
  fromUnit: UnitName,
  toUnit: UnitName,
  estimatedGramsOfQuantity: number | null,
): ConversionResult {
  const fromDefinition = UNIT_DEFINITIONS[fromUnit];
  const toDefinition = UNIT_DEFINITIONS[toUnit];
  const quantityInFromBase = quantity * fromDefinition.amountInBaseUnit;

  if (fromDefinition.family === toDefinition.family) {
    return { status: 'converted', quantity: quantityInFromBase / toDefinition.amountInBaseUnit };
  }

  const isVolumeToMass = fromDefinition.family === 'volume' && toDefinition.family === 'mass';
  const isCountToMass = fromDefinition.family === 'count' && toDefinition.family === 'mass';
  if (isVolumeToMass || isCountToMass) {
    if (!estimatedGramsOfQuantity || estimatedGramsOfQuantity <= 0) {
      return { status: 'needs-weight-estimate' };
    }
    return {
      status: 'converted',
      quantity: estimatedGramsOfQuantity / toDefinition.amountInBaseUnit,
    };
  }

  return { status: 'incompatible-units' };
}

import { UNIT_DEFINITIONS, UNIT_NAMES, type UnitName } from '../../../../shared/units';

interface UnitSelectProps {
  value: UnitName;
  onChange: (unit: UnitName) => void;
  accessibleLabel: string;
  isMissingInfo?: boolean;
}

export default function UnitSelect({
  value,
  onChange,
  accessibleLabel,
  isMissingInfo = false,
}: UnitSelectProps) {
  return (
    <select
      className={`input input--unit${isMissingInfo ? ' input--missing-info' : ''}`}
      aria-label={accessibleLabel}
      aria-invalid={isMissingInfo || undefined}
      value={value}
      onChange={(changeEvent) => onChange(changeEvent.target.value as UnitName)}
    >
      {UNIT_NAMES.map((unitName) => (
        <option key={unitName} value={unitName}>
          {UNIT_DEFINITIONS[unitName].label}
        </option>
      ))}
    </select>
  );
}

import { MARKUP_SLIDER } from '../../constants/calculator';
import type { BatchSettings, OverheadMode } from '../../types/calculator';

interface BatchSettingsCardProps {
  batchSettings: BatchSettings;
  onChange: (changes: Partial<BatchSettings>) => void;
}

const OVERHEAD_MODE_OPTIONS: { mode: OverheadMode; label: string; accessibleLabel: string }[] = [
  { mode: 'flat', label: '$', accessibleLabel: 'Flat dollar amount' },
  { mode: 'percent', label: '%', accessibleLabel: 'Percent of ingredient cost' },
];

export default function BatchSettingsCard({ batchSettings, onChange }: BatchSettingsCardProps) {
  return (
    <section className="batch-settings tone-rice" aria-labelledby="batch-settings-heading">
      <h2 id="batch-settings-heading" className="panel-heading">
        Your batch
      </h2>

      <div className="field">
        <label htmlFor="items-per-batch" className="field__label">
          Items per batch
        </label>
        <input
          id="items-per-batch"
          className="input"
          inputMode="numeric"
          placeholder="e.g. 12 buns"
          value={batchSettings.itemsPerBatch}
          onChange={(changeEvent) => onChange({ itemsPerBatch: changeEvent.target.value })}
        />
      </div>

      <div className="field-pair">
        <div className="field">
          <label htmlFor="labor-hours" className="field__label">
            Labor hours
          </label>
          <input
            id="labor-hours"
            className="input"
            inputMode="decimal"
            placeholder="0"
            value={batchSettings.laborHours}
            onChange={(changeEvent) => onChange({ laborHours: changeEvent.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="hourly-rate" className="field__label">
            Your hourly rate
          </label>
          <div className="price-input">
            <span aria-hidden="true">$</span>
            <input
              id="hourly-rate"
              className="input"
              inputMode="decimal"
              placeholder="0"
              value={batchSettings.hourlyRate}
              onChange={(changeEvent) => onChange({ hourlyRate: changeEvent.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="field">
        <span id="overhead-label" className="field__label">
          Overhead &amp; packaging
        </span>
        <div className="overhead-input">
          <div className="segmented-control" role="group" aria-labelledby="overhead-label">
            {OVERHEAD_MODE_OPTIONS.map((option) => (
              <button
                key={option.mode}
                type="button"
                aria-label={option.accessibleLabel}
                aria-pressed={batchSettings.overheadMode === option.mode}
                className="segmented-control__option"
                onClick={() => onChange({ overheadMode: option.mode })}
              >
                {option.label}
              </button>
            ))}
          </div>
          <input
            className="input"
            inputMode="decimal"
            aria-labelledby="overhead-label"
            placeholder={batchSettings.overheadMode === 'flat' ? '0.00' : '0'}
            value={batchSettings.overheadValue}
            onChange={(changeEvent) => onChange({ overheadValue: changeEvent.target.value })}
          />
        </div>
      </div>

      <div className="field">
        <div className="slider-label">
          <label htmlFor="markup-percent" className="field__label">
            Markup
          </label>
          <span className="slider-label__value">{batchSettings.markupPercent}%</span>
        </div>
        <input
          id="markup-percent"
          type="range"
          className="markup-slider"
          min={MARKUP_SLIDER.minimum}
          max={MARKUP_SLIDER.maximum}
          step={MARKUP_SLIDER.step}
          value={batchSettings.markupPercent}
          onChange={(changeEvent) => onChange({ markupPercent: Number(changeEvent.target.value) })}
        />
      </div>
    </section>
  );
}

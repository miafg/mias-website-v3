import { useState } from 'react';
import { MARKUP_SLIDER, MARKUP_TYPED_MAXIMUM } from '../../constants/calculator';
import { parsePositiveNumber } from '../../lib/numberInput';
import type { BatchSettings, OverheadMode } from '../../types/calculator';
import StepCard from './StepCard';

interface CostsAndProfitCardProps {
  batchSettings: BatchSettings;
  onChange: (changes: Partial<BatchSettings>) => void;
}

const OVERHEAD_MODE_OPTIONS: { mode: OverheadMode; label: string; accessibleLabel: string }[] = [
  { mode: 'flat', label: '$', accessibleLabel: 'Flat dollar amount' },
  { mode: 'percent', label: '%', accessibleLabel: 'Percent of ingredient cost' },
];

export default function CostsAndProfitCard({ batchSettings, onChange }: CostsAndProfitCardProps) {
  const [typedMarkupText, setTypedMarkupText] = useState(String(batchSettings.markupPercent));
  const [markupPercentShownInText, setMarkupPercentShownInText] = useState(
    batchSettings.markupPercent,
  );

  if (batchSettings.markupPercent !== markupPercentShownInText) {
    setMarkupPercentShownInText(batchSettings.markupPercent);
    setTypedMarkupText(String(batchSettings.markupPercent));
  }

  function changeTypedMarkup(inputText: string) {
    setTypedMarkupText(inputText);
    const typedMarkupPercent = parsePositiveNumber(inputText);
    if (typedMarkupPercent !== null && typedMarkupPercent <= MARKUP_TYPED_MAXIMUM) {
      setMarkupPercentShownInText(typedMarkupPercent);
      onChange({ markupPercent: typedMarkupPercent });
    }
  }

  return (
    <StepCard stepNumber={4} title="Your costs & profit" tabTone="sage">
      <div className="costs-and-profit">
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

        <div className="field costs-and-profit__markup">
          <div className="markup-label">
            <label id="markup-label" htmlFor="markup-percent" className="field__label">
              Markup
            </label>
            <div className="markup-label__input">
              <input
                id="markup-percent"
                className="input"
                inputMode="decimal"
                value={typedMarkupText}
                onChange={(changeEvent) => changeTypedMarkup(changeEvent.target.value)}
                onBlur={() => setTypedMarkupText(String(batchSettings.markupPercent))}
              />
              <span aria-hidden="true">%</span>
            </div>
          </div>
          <input
            type="range"
            className="markup-slider"
            aria-labelledby="markup-label"
            min={MARKUP_SLIDER.minimum}
            max={MARKUP_SLIDER.maximum}
            step={MARKUP_SLIDER.step}
            value={Math.min(batchSettings.markupPercent, MARKUP_SLIDER.maximum)}
            onChange={(changeEvent) =>
              onChange({ markupPercent: Number(changeEvent.target.value) })
            }
          />
        </div>
      </div>
    </StepCard>
  );
}

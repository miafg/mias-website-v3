import { useState, type FormEvent } from 'react';
import type { KrogerStore } from '../../../../shared/apiTypes';
import { ApiRequestError, findKrogerStores } from '../../lib/apiClient';
import type { SelectedKrogerStore } from '../../types/calculator';
import { STORE_ZIP_CODE_INPUT_ID } from '../../constants/calculator';
import StepCard from './StepCard';

function formatStoreLabel(store: KrogerStore): string {
  return `${store.name}, ${store.address}`;
}

interface StorePickerCardProps {
  selectedStore: SelectedKrogerStore | null;
  onSelectStore: (store: SelectedKrogerStore) => void;
}

export default function StorePickerCard({ selectedStore, onSelectStore }: StorePickerCardProps) {
  const [zipCodeInput, setZipCodeInput] = useState(selectedStore?.zipCode ?? '');
  const [nearbyStores, setNearbyStores] = useState<KrogerStore[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function searchStoresNearZipCode(submitEvent: FormEvent) {
    submitEvent.preventDefault();
    const zipCode = zipCodeInput.trim();
    setIsSearching(true);
    setErrorMessage(null);
    try {
      const foundStores = await findKrogerStores(zipCode);
      setNearbyStores(foundStores);
      if (foundStores.length === 0) setErrorMessage('No Kroger stores found near that ZIP code.');
      const nearestStore = foundStores[0];
      if (nearestStore) {
        onSelectStore({
          zipCode,
          locationId: nearestStore.locationId,
          storeName: formatStoreLabel(nearestStore),
        });
      }
    } catch (error) {
      setErrorMessage(error instanceof ApiRequestError ? error.message : 'Could not find stores.');
    } finally {
      setIsSearching(false);
    }
  }

  function chooseStore(locationId: string) {
    const chosenStore = nearbyStores.find((store) => store.locationId === locationId);
    if (!chosenStore) return;
    onSelectStore({
      zipCode: zipCodeInput.trim(),
      locationId: chosenStore.locationId,
      storeName: formatStoreLabel(chosenStore),
    });
  }

  const storeOptions =
    nearbyStores.length > 0
      ? nearbyStores.map((store) => ({
          locationId: store.locationId,
          label: formatStoreLabel(store),
        }))
      : selectedStore
        ? [{ locationId: selectedStore.locationId, label: selectedStore.storeName }]
        : [];

  return (
    <StepCard stepNumber={1} title="Pick your Kroger store" tabTone="sage">
      <form className="store-picker" onSubmit={searchStoresNearZipCode}>
        <div className="field store-picker__zip">
          <label htmlFor={STORE_ZIP_CODE_INPUT_ID} className="field__label">
            ZIP code
          </label>
          <div className="store-picker__zip-row">
            <input
              id={STORE_ZIP_CODE_INPUT_ID}
              className="input"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="48201"
              value={zipCodeInput}
              onChange={(changeEvent) => setZipCodeInput(changeEvent.target.value)}
            />
            <button
              type="submit"
              className="button button--dark"
              disabled={isSearching || zipCodeInput.trim().length !== 5}
            >
              {isSearching ? 'Finding…' : 'Find stores'}
            </button>
          </div>
        </div>
        <div className="field store-picker__store">
          <label htmlFor="kroger-store" className="field__label">
            Store
          </label>
          <select
            id="kroger-store"
            className="input"
            disabled={storeOptions.length === 0}
            value={selectedStore?.locationId ?? ''}
            onChange={(changeEvent) => chooseStore(changeEvent.target.value)}
          >
            {storeOptions.length === 0 && <option value="">Enter a ZIP code first</option>}
            {storeOptions.map((storeOption) => (
              <option key={storeOption.locationId} value={storeOption.locationId}>
                {storeOption.label}
              </option>
            ))}
          </select>
        </div>
      </form>
      {errorMessage ? (
        <p className="field__error" role="alert">
          {errorMessage}
        </p>
      ) : (
        <p className="field__hint">
          Prices vary by store. Your store is remembered on this device.
        </p>
      )}
    </StepCard>
  );
}

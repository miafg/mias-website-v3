import { useState } from 'react';

function readStoredValue<StoredValue>(storageKey: string, fallbackValue: StoredValue): StoredValue {
  try {
    const storedText = window.localStorage.getItem(storageKey);
    return storedText === null ? fallbackValue : (JSON.parse(storedText) as StoredValue);
  } catch {
    return fallbackValue;
  }
}

export function useLocalStorage<StoredValue>(
  storageKey: string,
  fallbackValue: StoredValue,
): [StoredValue, (newValue: StoredValue) => void] {
  const [storedValue, setStoredValue] = useState<StoredValue>(() =>
    readStoredValue(storageKey, fallbackValue),
  );

  function saveValue(newValue: StoredValue) {
    setStoredValue(newValue);
    try {
      if (newValue === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, JSON.stringify(newValue));
    } catch {
      return;
    }
  }

  return [storedValue, saveValue];
}

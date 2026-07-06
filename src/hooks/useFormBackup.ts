import { useState, useEffect } from 'react';

/**
 * Custom hook to persistently backup form input values inside localStorage.
 * Keeps drafts intact across screen navigation or page refreshes.
 */
export function useFormBackup<T>(
  key: string,
  initialValue: T
): [T, (val: T | ((prev: T) => T)) => void, () => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.error('Failed to retrieve backup state from localStorage:', err);
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save backup state to localStorage:', err);
    }
  }, [key, state]);

  const clearBackup = () => {
    try {
      localStorage.removeItem(key);
      setState(initialValue);
    } catch (err) {
      console.error('Failed to clear backup state from localStorage:', err);
    }
  };

  return [state, setState, clearBackup];
}

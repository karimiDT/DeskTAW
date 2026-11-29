import { useState, useEffect, useCallback, useRef } from 'react';

export function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw) as T;
        if (
          typeof initialValue === 'object' &&
          initialValue !== null &&
          !Array.isArray(initialValue) &&
          typeof parsed === 'object' &&
          parsed !== null &&
          !Array.isArray(parsed)
        ) {
          return { ...initialValue, ...parsed };
        }
        return parsed;
      }
    } catch {
      // Fallback to initial value when localStorage is unavailable or malformed
    }
    return initialValue;
  });

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore quota errors gracefully
      }
    }, 280);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [key, value]);

  const reset = useCallback(() => {
    setValue(initialValue);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }, [initialValue, key]);

  return [value, setValue, reset] as const;
}

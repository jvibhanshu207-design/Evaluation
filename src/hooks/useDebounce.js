import { useState, useEffect } from 'react';

/**
 * Custom hook that delays updating a value until after `delay` ms
 * have elapsed since the last change. Ideal for search inputs & REST API queries.
 */
export function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

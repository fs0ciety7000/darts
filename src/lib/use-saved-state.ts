import { useEffect, useState } from 'react';

/** State kept in this browser, so a reload or "Reprendre" does not lose the game. Client-only components. */
export function useSavedState<T>(key: string, initial: () => T, isValid: (value: unknown) => boolean) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (saved !== null && isValid(saved)) return saved as T;
    } catch {
      // Unreadable or blocked storage: start fresh.
    }
    return initial();
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: the game goes on, it just will not survive a reload.
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export const savedGameKey = (gameId: string) => `darts:game:${gameId}`;

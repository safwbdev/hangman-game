import { useEffect } from 'react';

/*
 * Listens for physical keydown events and forwards single a-z letter presses to the provided callback. 
 * Attempted/disabled letters are automatically ignored 
 */
export function useKeyboard(onLetter: (letter: string) => void, disabled = false): void {
  useEffect(() => {
    if (disabled) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (/^[a-z]$/.test(key)) {
        onLetter(key);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onLetter, disabled]);
}

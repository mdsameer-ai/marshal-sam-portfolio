import { useEffect } from 'react';

interface ShortcutOptions {
  onToggleCommand: () => void;
  onOpenOwner: () => void;
}

export function useGlobalShortcuts({
  onToggleCommand,
  onOpenOwner,
}: ShortcutOptions): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && key === 'k') {
        event.preventDefault();
        onToggleCommand();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.shiftKey && key === 'a') {
        event.preventDefault();
        onOpenOwner();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleCommand, onOpenOwner]);
}

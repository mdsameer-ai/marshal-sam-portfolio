import { useCallback } from 'react';

export function useClipboard(onNotify: (message: string) => void) {
  return useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        onNotify(`${label} copied!`);
      } catch {
        // Fallback for contexts without async clipboard permissions
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          onNotify(`${label} copied!`);
        } catch {
          onNotify(`Copy manually: ${text}`);
        } finally {
          document.body.removeChild(textarea);
        }
      }
    },
    [onNotify],
  );
}

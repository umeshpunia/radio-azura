import { useEffect } from 'react';

type KeyCombo = {
    key: string;
    ctrlKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
};

export function useKeyboardShortcut(combo: KeyCombo, callback: (e: KeyboardEvent) => void) {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Match key
            if (event.key.toLowerCase() !== combo.key.toLowerCase()) return;
            
            // Match modifiers (if missing in combo, don't care. If true, must be true)
            if (combo.ctrlKey && !event.ctrlKey && !event.metaKey) return;
            if (combo.shiftKey && !event.shiftKey) return;
            if (combo.altKey && !event.altKey) return;

            // Prevent default browser behavior if it's a specific hotkey combo we are intercepting
            if (combo.ctrlKey || combo.altKey) {
                 event.preventDefault();
            }

            callback(event);
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [combo, callback]);
}

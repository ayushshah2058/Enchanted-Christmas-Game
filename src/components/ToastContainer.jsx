import React from 'react';
import { useGame } from '../context/GameContext.jsx';

export function ToastContainer() {
  const { toasts } = useGame();
  return (
    <div id="toast-container" className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.message}
        </div>
      ))}
    </div>
  );
}

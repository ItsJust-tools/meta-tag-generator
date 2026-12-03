'use client';

import React from 'react';
import { accentButtonClass, neutralButtonClass } from '../ui-shared';

interface ToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onCopyHtml: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onCopyHtml,
}) => {
  return (
    <div
      className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-gray-900"
      role="group"
      aria-label="Meta tag tool controls"
    >
      <button
        type="button"
        onClick={onCopyHtml}
        data-testid="btn-toolbar-copy-html"
        className={accentButtonClass}
      >
        Copy HTML
      </button>
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        data-testid="btn-undo"
        className={neutralButtonClass}
      >
        Undo
      </button>
      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        data-testid="btn-redo"
        className={neutralButtonClass}
      >
        Redo
      </button>
      <button
        type="button"
        onClick={onReset}
        data-testid="btn-reset"
        className={neutralButtonClass}
      >
        Clear / reset
      </button>
    </div>
  );
};

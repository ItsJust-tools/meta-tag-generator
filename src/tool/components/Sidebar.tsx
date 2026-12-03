'use client';

import React from 'react';
import { DESCRIPTION_LIMIT, TITLE_LIMIT, type ToolState } from '../types';

interface SidebarProps {
  state: ToolState;
}

export const Sidebar: React.FC<SidebarProps> = ({ state }) => {
  return (
    <div className="h-full space-y-6 overflow-y-auto p-4 text-sm" data-testid="meta-sidebar">
      <div>
        <h3 className="mb-2 font-medium text-gray-900 dark:text-gray-100">Character budgets</h3>
        <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
          <li className="flex justify-between gap-2">
            <span>Title</span>
            <span className="tabular-nums">
              {state.title.length} / {TITLE_LIMIT}
            </span>
          </li>
          <li className="flex justify-between gap-2">
            <span>Description</span>
            <span className="tabular-nums">
              {state.description.length} / {DESCRIPTION_LIMIT}
            </span>
          </li>
        </ul>
        <p className="mt-2 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
          Titles above ~60 characters and descriptions above ~160 characters get cut off in Google
          results. The search preview shows how your page will look.
        </p>
      </div>

      <div>
        <h3 className="mb-2 font-medium text-gray-900 dark:text-gray-100">Keyboard shortcuts</h3>
        <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
          <li>
            <kbd>U</kbd> — Copy generated HTML
          </li>
          <li>
            <kbd>G</kbd> — Copy canonical URL
          </li>
          <li>
            <kbd>S</kbd> — Copy shareable link
          </li>
          <li>
            <kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Ctrl</kbd>+<kbd>Y</kbd> — Undo / redo
          </li>
          <li>
            <kbd>Ctrl</kbd>+<kbd>?</kbd> — Show all shortcuts
          </li>
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-medium text-gray-900 dark:text-gray-100">
          Import, export &amp; share
        </h3>
        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
          Use the toolbar menu to export the current tags as a <code>.itsjust.json</code> file,
          import one, or copy a shareable URL that restores exactly this configuration.
        </p>
      </div>

      <div>
        <h3 className="mb-2 font-medium text-gray-900 dark:text-gray-100">Privacy</h3>
        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
          Everything runs in your browser. Your inputs never leave this device unless you export or
          share them yourself.
        </p>
      </div>
    </div>
  );
};

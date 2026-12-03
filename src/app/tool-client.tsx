'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ToolShell, useTool, useUrlState, ImportExport } from '@itsjust/core';
import { toolConfig, templateBaseVersion, Canvas, Toolbar, Sidebar, summaryText } from '@/tool';
import { metaTagGeneratorTool } from '@/tool/tool-definition';
import { canonicalUrl, generateMetaTags, type Preset, type ToolState } from '@/tool/types';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function useToolShortcuts(handlers: {
  onCopyHtml: () => void;
  onCopyUrl: () => void;
  onShare: () => void;
}) {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const h = handlersRef.current;
      const key = e.key.toLowerCase();
      if (key === 'u') {
        e.preventDefault();
        h.onCopyHtml();
      } else if (key === 'g') {
        e.preventDefault();
        h.onCopyUrl();
      } else if (key === 's') {
        e.preventDefault();
        h.onShare();
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}

export default function ToolClient() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const tool = useTool<ToolState>(metaTagGeneratorTool, canvasRef);
  const { state: toolState, toast } = tool;
  const state = toolState.data;
  const setState = toolState.setData;
  const showToast = toast;

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerWidth > 768 && toolConfig.features.sidebar
  );

  const handleCopyHtml = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(generateMetaTags(state));
      showToast('Meta tags copied to clipboard', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to copy meta tags';
      showToast(message, 'error');
    }
  }, [showToast, state]);

  const handleCopyUrl = useCallback(async () => {
    const canonical = canonicalUrl(state);
    if (!canonical) {
      showToast('Set a site URL or path first', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(canonical);
      showToast('Canonical URL copied to clipboard', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to copy URL';
      showToast(message, 'error');
    }
  }, [showToast, state]);

  const { createShareUrl, isSharing } = useUrlState({
    toolId: toolConfig.id,
    serialize: () => metaTagGeneratorTool.serialize(toolState.data),
    deserialize: (data) => metaTagGeneratorTool.deserialize(data),
    onStateLoaded: (data) => toolState.setData(data as ToolState),
    showToast,
  });

  const handleShare = useCallback(async () => {
    await createShareUrl(toolConfig.name);
  }, [createShareUrl]);

  useToolShortcuts({ onCopyHtml: handleCopyHtml, onCopyUrl: handleCopyUrl, onShare: handleShare });

  const handleReset = useCallback(() => {
    if (typeof window !== 'undefined') {
      const confirmed = window.confirm('Reset all fields to the sample defaults?');
      if (!confirmed) return;
    }
    setState(metaTagGeneratorTool.initialState);
    showToast('Reset to defaults', 'success');
  }, [setState, showToast]);

  const handleApplyPreset = useCallback(
    (preset: Preset) => {
      setState((prev) => ({ ...prev, ...preset.state }));
      showToast(`Preset “${preset.label}” applied`, 'success');
    },
    [setState, showToast]
  );

  const toolbarContent = (
    <>
      <Toolbar
        canUndo={toolState.canUndo}
        canRedo={toolState.canRedo}
        onUndo={toolState.undo}
        onRedo={toolState.redo}
        onReset={handleReset}
        onCopyHtml={() => void handleCopyHtml()}
      />
      <ImportExport
        formats={tool.supportedFormats}
        onExport={tool.handleExport}
        onImport={tool.importFromFile}
        isImporting={tool.isImporting}
        isExporting={tool.isExporting}
        onShare={() => void handleShare()}
        isSharing={isSharing}
      />
    </>
  );

  const sidebarContent = <Sidebar state={state} />;

  const canvasContent = (
    <div ref={canvasRef}>
      <Canvas
        state={state}
        onChange={(next) => setState(() => next)}
        onCopyHtml={() => void handleCopyHtml()}
        onCopyUrl={() => void handleCopyUrl()}
        onApplyPreset={handleApplyPreset}
      />
    </div>
  );

  const statusBarContent = (
    <>
      <span
        className={`status-slot status-slot-state ${toolState.isDirty ? 'status-unsaved' : 'status-saved'}`}
      >
        {toolState.isDirty ? (
          <>
            <span className="status-saving-dot" />
            Unsaved
          </>
        ) : toolState.lastSaved ? (
          <>Saved {toolState.lastSaved}</>
        ) : (
          'Ready'
        )}
      </span>
      <span className="status-slot status-slot-summary">{summaryText(state)}</span>
      <span className="status-slot status-slot-tool-version">Tool v{toolConfig.version}</span>
      <span className="status-slot status-slot-template-version">
        Template v{templateBaseVersion}
      </span>
    </>
  );

  return (
    <ToolShell
      config={toolConfig}
      actions={tool.toolbarActions}
      sidebarOpen={sidebarOpen}
      onSidebarChange={setSidebarOpen}
      toolbar={toolbarContent}
      sidebar={sidebarContent}
      canvas={canvasContent}
      statusBar={statusBarContent}
    />
  );
}

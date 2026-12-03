import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import ToolClient from '@/app/tool-client';
import ToolClientWrapper from '@/app/tool-client-wrapper';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('next/dynamic', () => ({
  default: () => () => <div data-testid="dynamic-tool-client">dynamic-tool-client</div>,
}));

const mockSetData = vi.fn();
const mockToast = vi.fn();
const mockUndo = vi.fn();
const mockRedo = vi.fn();
const mockHandleExport = vi.fn();
const mockImport = vi.fn();
const mockCreateShareUrl = vi.fn().mockResolvedValue('http://localhost:3000/?state=xyz');

vi.mock('@itsjust/core', () => ({
  ToolShell: ({ toolbar, sidebar, canvas, statusBar }: Record<string, unknown>) => (
    <div>
      <div>{toolbar as ReactNode}</div>
      <div>{sidebar as ReactNode}</div>
      <div>{canvas as ReactNode}</div>
      <div>{statusBar as ReactNode}</div>
    </div>
  ),
  ImportExport: ({ onShare }: { onShare?: () => void }) => (
    <button type="button" onClick={onShare}>
      trigger-share
    </button>
  ),
  useTool: () => ({
    state: {
      data: {
        title: 'Sample Title',
        description: 'Sample description.',
        siteName: 'Sample',
        siteUrl: 'https://example.com',
        path: '/about',
        keywords: 'a, b',
        robotsIndex: 'index',
        viewport: 'width=device-width, initial-scale=1',
        ogType: 'article',
        ogImage: '',
        ogImageWidth: '',
        ogImageHeight: '',
        ogLocale: 'en_US',
        twitterCard: 'summary',
        twitterSite: '',
        twitterCreator: '',
      },
      setData: mockSetData,
      undo: mockUndo,
      redo: mockRedo,
      canUndo: true,
      canRedo: false,
      isDirty: false,
      lastSaved: 'just now',
    },
    toast: mockToast,
    supportedFormats: ['json'],
    handleExport: mockHandleExport,
    importFromFile: mockImport,
    isImporting: false,
    isExporting: false,
    toolbarActions: {},
  }),
  useUrlState: () => ({ createShareUrl: mockCreateShareUrl, isSharing: false }),
}));

vi.mock('@/tool', () => ({
  toolConfig: {
    id: 'meta-tag-generator',
    name: 'Meta Tag Generator',
    version: '1.0.0',
    features: { sidebar: true },
    theme: { brand: 'Meta Tag Generator' },
  },
  templateBaseVersion: '1.4.0',
  Canvas: ({
    state,
    onChange,
    onCopyHtml,
    onCopyUrl,
    onApplyPreset,
  }: {
    state: { title: string };
    onChange?: (next: unknown) => void;
    onCopyHtml?: () => void;
    onCopyUrl?: () => void;
    onApplyPreset: (preset: { label: string; state: Record<string, string> }) => void;
  }) => (
    <div>
      <div data-testid="mock-canvas">{String(state.title)}</div>
      <button type="button" onClick={onCopyHtml}>
        canvas-copy
      </button>
      <button type="button" onClick={onCopyUrl}>
        canvas-url
      </button>
      <button
        type="button"
        onClick={() => onApplyPreset({ label: 'Blog post', state: { title: 'B' } })}
      >
        apply-preset
      </button>
    </div>
  ),
  Toolbar: ({
    onUndo,
    onRedo,
    onReset,
    onCopyHtml,
  }: {
    onUndo?: () => void;
    onRedo?: () => void;
    onReset?: () => void;
    onCopyHtml?: () => void;
  }) => (
    <div>
      <button type="button" onClick={onUndo}>
        t-undo
      </button>
      <button type="button" onClick={onRedo}>
        t-redo
      </button>
      <button type="button" onClick={onReset}>
        t-reset
      </button>
      <button type="button" onClick={onCopyHtml}>
        t-copy
      </button>
    </div>
  ),
  Sidebar: () => <div>sidebar</div>,
  summaryText: (state: { title: string; description: string }) =>
    `Title ${state.title.length}/60 · Description ${state.description.length}/160`,
}));

vi.mock('@/tool/tool-definition', () => ({
  metaTagGeneratorTool: {
    initialState: { title: 'Default', description: '' },
    serialize: (state: unknown) => JSON.stringify(state),
    deserialize: (data: unknown) => ({ success: true, data }),
  },
}));

describe('app client and keyboard shortcuts', () => {
  beforeEach(() => {
    mockSetData.mockReset();
    mockToast.mockReset();
    mockUndo.mockReset();
    mockRedo.mockReset();
    mockCreateShareUrl.mockReset().mockResolvedValue('http://localhost:3000/?state=xyz');
    Object.defineProperty(navigator, 'clipboard', {
      writable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
    window.history.replaceState(null, '', 'http://localhost:3000/');
  });

  it('renders dynamic tool client wrapper', () => {
    render(<ToolClientWrapper />);
    expect(screen.getByTestId('dynamic-tool-client')).toBeInTheDocument();
  });

  it('renders the tool client shell with canvas content', () => {
    render(<ToolClient />);
    expect(screen.getByTestId('mock-canvas')).toHaveTextContent('Sample Title');
    expect(screen.getByText('sidebar')).toBeInTheDocument();
  });

  it('copies generated HTML when U is pressed outside a field', async () => {
    render(<ToolClient />);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'u' }));
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith('Meta tags copied to clipboard', 'success');
  });

  it('copies the canonical URL when G is pressed', async () => {
    render(<ToolClient />);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'g' }));
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://example.com/about');
    expect(mockToast).toHaveBeenCalledWith('Canonical URL copied to clipboard', 'success');
  });

  it('creates a share URL when S is pressed', async () => {
    render(<ToolClient />);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 's' }));
    });
    expect(mockCreateShareUrl).toHaveBeenCalled();
  });

  it('ignores shortcuts while typing in a form field', () => {
    render(<ToolClient />);
    const input = document.createElement('input');
    document.body.appendChild(input);
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', bubbles: true }));
    });
    // Simulated via a real input target: the window handler ignores typing targets.
    expect(mockToast).not.toHaveBeenCalledWith('Meta tags copied to clipboard', 'success');
    document.body.removeChild(input);
  });

  it('ignores modifier-key combinations', () => {
    render(<ToolClient />);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', ctrlKey: true }));
    });
    expect(mockToast).not.toHaveBeenCalledWith('Meta tags copied to clipboard', 'success');
  });

  it('wires toolbar undo/redo/reset/copy handlers', () => {
    render(<ToolClient />);
    fireEvent.click(screen.getByText('t-undo'));
    expect(mockUndo).toHaveBeenCalled();
    fireEvent.click(screen.getByText('t-redo'));
    expect(mockRedo).toHaveBeenCalled();
    fireEvent.click(screen.getByText('t-copy'));
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('applies a preset from the canvas', () => {
    render(<ToolClient />);
    fireEvent.click(screen.getByText('apply-preset'));
    expect(mockSetData).toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith('Preset “Blog post” applied', 'success');
  });

  it('handles the share flow from the import/export control', async () => {
    render(<ToolClient />);
    await act(async () => {
      fireEvent.click(screen.getByText('trigger-share'));
    });
    expect(mockCreateShareUrl).toHaveBeenCalled();
  });

  it('shows an error toast when the clipboard fails', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    render(<ToolClient />);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'u' }));
    });
    expect(mockToast).toHaveBeenCalledWith('denied', 'error');
  });

  it('copies the canonical URL from the canvas button', () => {
    render(<ToolClient />);
    vi.spyOn(navigator.clipboard, 'writeText').mockReset();
    fireEvent.click(screen.getByText('canvas-url'));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://example.com/about');
  });
});

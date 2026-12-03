import { describe, it, expect, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import type { ReactNode } from 'react';
import manifest from '@/app/manifest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import ErrorPage from '@/app/error';
import NotFound from '@/app/not-found';
import { JsonLd } from '@/app/json-ld';
import ToolPage from '@/app/page';
import { cn } from '@/lib/utils';
import { generateJsonLd, generateToolMetadata } from '@/lib/seo';
import toolConfig from '@/tool/tool.config';
import { getPublicSiteUrl, templateMetadata } from '@/tool/template-metadata';
import { metaTagGeneratorTool } from '@/tool/tool-definition';
import { Canvas } from '@/tool/components/Canvas';
import { Sidebar } from '@/tool/components/Sidebar';
import { Toolbar } from '@/tool/components/Toolbar';
import { DEFAULT_STATE, PRESETS } from '@/tool/types';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/app/tool-client-wrapper', () => ({
  default: () => <div data-testid="tool-client-wrapper">tool-client-wrapper</div>,
}));

describe('app and seo', () => {
  const getOgImageUrl = (
    images: NonNullable<NonNullable<ReturnType<typeof generateToolMetadata>['openGraph']>['images']>
  ): string | undefined => {
    const list = Array.isArray(images) ? images : [images];
    const first = list[0];
    if (!first) return undefined;
    if (typeof first === 'string') return first;
    if (first instanceof URL) return first.toString();
    return String(first.url);
  };

  it('builds metadata and json-ld values', () => {
    const metadata = generateToolMetadata(toolConfig);
    const jsonLd = generateJsonLd(toolConfig);

    expect(metadata.creator).toBe(toolConfig.name);
    expect(metadata.metadataBase?.toString()).toBe('http://localhost:3000/');
    const ogUrl = metadata.openGraph?.images ? getOgImageUrl(metadata.openGraph.images) : undefined;
    expect(ogUrl).toContain('/og.svg');
    expect(jsonLd.url).toBe('http://localhost:3000');
    expect(jsonLd.featureList.length).toBeGreaterThan(0);
  });

  it('returns site manifest, robots and sitemap', () => {
    const man = manifest();
    const rob = robots();
    expect(man.name).toBe(toolConfig.name);
    expect(rob.rules).toEqual([{ userAgent: '*', allow: '/', disallow: ['/api/'] }]);
    const sites = sitemap();
    expect(sites.length).toBeGreaterThan(0);
    expect(sites[0]).toHaveProperty('url');
  });

  it('renders error and not-found pages', () => {
    render(<ErrorPage error={new Error('boom')} reset={() => {}} />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    cleanup();
    render(<NotFound />);
    expect(screen.getByText('Page not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/');
  });

  it('renders top-level tool page', () => {
    render(<ToolPage />);
    expect(screen.getByTestId('tool-client-wrapper')).toBeInTheDocument();
    expect(document.querySelector('script[type="application/ld+json"]')).toBeInTheDocument();
  });

  it('covers tool config and definition', () => {
    expect(cn('a', undefined, 'b', false, null, 'c')).toBe('a b c');
    expect(getPublicSiteUrl()).toBe('http://localhost:3000');
    expect(metaTagGeneratorTool.id).toBe('meta-tag-generator');
    expect(metaTagGeneratorTool.name).toBe(toolConfig.name);
    expect(metaTagGeneratorTool.version).toBe(toolConfig.version);
    expect(toolConfig.exportFormats).toEqual(['json']);
    expect(toolConfig.features.undoRedo).toBe(true);
    expect(toolConfig.shortcuts?.[0]?.shortcuts.length).toBeGreaterThanOrEqual(3);
    expect(templateMetadata.appName).toBe(toolConfig.name);

    const repaired = metaTagGeneratorTool.deserialize({ nope: true });
    expect(repaired.success).toBe(true);
    if (repaired.success) {
      expect(repaired.data).toEqual(DEFAULT_STATE);
    }
    const serialized = metaTagGeneratorTool.serialize(DEFAULT_STATE);
    const parsed = JSON.parse(serialized) as Record<string, unknown>;
    expect(parsed.title).toBe(DEFAULT_STATE.title);
    expect(PRESETS.length).toBeGreaterThanOrEqual(4);
  });

  it('renders tool components with default state', () => {
    const noop = () => {};
    render(
      <>
        <Toolbar canUndo canRedo onUndo={noop} onRedo={noop} onReset={noop} onCopyHtml={noop} />
        <Sidebar state={{ ...DEFAULT_STATE }} />
        <Canvas
          state={{ ...DEFAULT_STATE }}
          onChange={noop}
          onCopyHtml={noop}
          onCopyUrl={noop}
          onApplyPreset={noop}
        />
      </>
    );

    expect(screen.getByTestId('meta-canvas')).toBeInTheDocument();
    expect(screen.getByTestId('meta-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('output-html')).toHaveTextContent('<title>');
    expect(screen.getByTestId('search-preview')).toBeInTheDocument();
    expect(screen.getByTestId('og-preview')).toBeInTheDocument();
    expect(screen.getByTestId('twitter-preview')).toBeInTheDocument();
    expect(screen.getByTestId('preset-blog')).toBeInTheDocument();
    expect(screen.getByTestId('canonical-url')).toHaveTextContent(
      'https://example.com/blog/meta-tags-guide'
    );
    expect(screen.getByTestId('btn-reset')).toBeInTheDocument();
    expect(screen.getByTestId('btn-undo')).toBeEnabled();
  });

  it('shows no canonical URL when site URL and path are empty', () => {
    const noop = () => {};
    render(
      <Canvas
        state={{ ...DEFAULT_STATE, siteUrl: '', path: '' }}
        onChange={noop}
        onCopyHtml={noop}
        onCopyUrl={noop}
        onApplyPreset={noop}
      />
    );
    expect(screen.getByTestId('output-html')).not.toHaveTextContent('rel="canonical"');
    expect(screen.getByTestId('btn-copy-url')).toBeDisabled();
  });
});

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_STATE,
  DESCRIPTION_LIMIT,
  TITLE_LIMIT,
  canonicalUrl,
  truncate,
  escapeAttr,
  buildBasicTags,
  buildOpenGraph,
  buildTwitter,
  generateMetaTags,
  previewSearch,
  previewSearchText,
  summaryText,
  type ToolState,
} from '@/tool/types';
import {
  metaTagGeneratorTool,
  serializeState,
  deserializeState,
  roundTrips,
} from '@/tool/tool-definition';

function stateWith(patch: Partial<ToolState>): ToolState {
  return { ...DEFAULT_STATE, ...patch };
}

describe('canonical URL', () => {
  it('joins site URL and path', () => {
    expect(canonicalUrl({ siteUrl: 'https://example.com', path: '/blog/post' })).toBe(
      'https://example.com/blog/post'
    );
  });

  it('adds a leading slash to the path', () => {
    expect(canonicalUrl({ siteUrl: 'https://example.com', path: 'about' })).toBe(
      'https://example.com/about'
    );
  });

  it('normalizes trailing slashes on the site URL', () => {
    expect(canonicalUrl({ siteUrl: 'https://example.com/', path: '/' })).toBe(
      'https://example.com/'
    );
  });

  it('uses the path alone when no site URL is set', () => {
    expect(canonicalUrl({ siteUrl: '', path: '/about' })).toBe('/about');
  });

  it('returns null when neither site URL nor path is set', () => {
    expect(canonicalUrl({ siteUrl: '', path: '' })).toBeNull();
    expect(canonicalUrl({ siteUrl: '   ', path: '  ' })).toBeNull();
  });
});

describe('truncation', () => {
  it('keeps short values untouched', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('trims input before measuring', () => {
    expect(truncate('  hello  ', 10)).toBe('hello');
  });

  it('cuts at a word boundary when close to the limit', () => {
    const value = 'One two three four five six seven eight';
    const result = truncate(value, 20);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(21);
    expect(result.slice(0, -1)).not.toMatch(/\s$/);
  });

  it('hard-cuts when no suitable word boundary exists', () => {
    const value = 'a'.repeat(100);
    const result = truncate(value, 60);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBe(61);
  });

  it('respects exact length at the boundary', () => {
    expect(truncate('a'.repeat(60), 60)).toBe('a'.repeat(60));
  });
});

describe('escaping', () => {
  it('escapes quotes, angle brackets and ampersands', () => {
    expect(escapeAttr('a"b<c>&d>e')).toBe('a&quot;b&lt;c&gt;&amp;d&gt;e');
  });
});

describe('meta tag generation', () => {
  it('renders all basic tags for a complete state', () => {
    const tags = buildBasicTags(DEFAULT_STATE).join('\n');
    expect(tags).toContain('<title>');
    expect(tags).toContain('<meta name="description"');
    expect(tags).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1" />'
    );
    expect(tags).toContain('<meta name="robots" content="index, follow" />');
    expect(tags).toContain(
      '<link rel="canonical" href="https://example.com/blog/meta-tags-guide" />'
    );
    expect(tags).toContain(
      '<meta name="keywords" content="seo, meta tags, open graph, twitter cards" />'
    );
  });

  it('uses noindex, nofollow for private pages', () => {
    const tags = buildBasicTags(stateWith({ robotsIndex: 'noindex' })).join('\n');
    expect(tags).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  it('skips optional tags when their values are empty', () => {
    const tags = buildBasicTags(
      stateWith({
        title: '',
        description: '   ',
        keywords: '',
        siteUrl: '',
        path: '',
        viewport: '   ',
      })
    ).join('\n');
    expect(tags).toContain('<title>Untitled</title>');
    expect(tags).not.toContain('name="description"');
    expect(tags).not.toContain('rel="canonical"');
    expect(tags).not.toContain('name="keywords"');
    expect(tags).not.toContain('name="viewport"');
  });

  it('escapes user input in attributes', () => {
    const tags = buildBasicTags(stateWith({ title: 'Say "hi" <now>' })).join('\n');
    expect(tags).toContain('<title>Say &quot;hi&quot; &lt;now&gt;</title>');
    expect(tags).not.toContain('<title>Say "hi"');
  });

  it('renders Open Graph tags with image dimensions and locale', () => {
    const tags = buildOpenGraph(DEFAULT_STATE).join('\n');
    expect(tags).toContain('<meta property="og:title"');
    expect(tags).toContain('<meta property="og:type" content="article" />');
    expect(tags).toContain(
      '<meta property="og:url" content="https://example.com/blog/meta-tags-guide" />'
    );
    expect(tags).toContain('<meta property="og:image:width" content="1200" />');
    expect(tags).toContain('<meta property="og:image:height" content="630" />');
    expect(tags).toContain('<meta property="og:locale" content="en_US" />');
    expect(tags).toContain('<meta property="og:site_name" content="Example Co" />');
  });

  it('omits Open Graph image dimensions when empty', () => {
    const tags = buildOpenGraph(stateWith({ ogImageWidth: '', ogImageHeight: '' })).join('\n');
    expect(tags).not.toContain('og:image:width');
    expect(tags).not.toContain('og:image:height');
  });

  it('renders Twitter Card tags and reuses the OG image', () => {
    const tags = buildTwitter(DEFAULT_STATE).join('\n');
    expect(tags).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(tags).toContain('<meta name="twitter:site" content="@exampleco" />');
    expect(tags).toContain('<meta name="twitter:creator" content="@exampledev" />');
    expect(tags).toContain(
      '<meta name="twitter:image" content="https://example.com/images/meta-tags-guide-1200x630.jpg" />'
    );
  });

  it('omits twitter handles when empty', () => {
    const tags = buildTwitter(stateWith({ twitterSite: '', twitterCreator: '' })).join('\n');
    expect(tags).not.toContain('twitter:site');
    expect(tags).not.toContain('twitter:creator');
  });

  it('produces the full document in stable order', () => {
    const output = generateMetaTags(DEFAULT_STATE);
    const titlePos = output.indexOf('<title>');
    const ogPos = output.indexOf('og:title');
    const twPos = output.indexOf('twitter:card');
    expect(titlePos).toBeGreaterThanOrEqual(0);
    expect(ogPos).toBeGreaterThan(titlePos);
    expect(twPos).toBeGreaterThan(ogPos);
    expect(output.split('\n').length).toBeGreaterThan(10);
  });
});

describe('search preview', () => {
  it('shows the full title and description when under the limits', () => {
    const state = stateWith({
      title: 'Short title',
      description: 'Short description.',
    });
    const preview = previewSearch(state);
    expect(preview.title).toBe('Short title');
    expect(preview.description).toBe('Short description.');
    expect(preview.titleOver).toBe(false);
    expect(preview.descriptionOver).toBe(false);
    expect(preview.url).toBe('https://example.com/blog/meta-tags-guide');
  });

  it('flags and truncates an over-length title', () => {
    const preview = previewSearch(stateWith({ title: 'x'.repeat(TITLE_LIMIT + 30) }));
    expect(preview.titleOver).toBe(true);
    expect(preview.title.endsWith('…')).toBe(true);
    expect(preview.title.length).toBeLessThanOrEqual(TITLE_LIMIT + 1);
  });

  it('flags and truncates an over-length description', () => {
    const preview = previewSearch(stateWith({ description: 'word '.repeat(40).trim() }));
    expect(preview.descriptionOver).toBe(true);
    expect(preview.description.length).toBeLessThanOrEqual(DESCRIPTION_LIMIT + 1);
    expect(preview.description.endsWith('…')).toBe(true);
  });

  it('falls back for missing title, description and URL', () => {
    const preview = previewSearch(
      stateWith({ title: '  ', description: '', siteUrl: '', path: '' })
    );
    expect(preview.title).toBe('(untitled)');
    expect(preview.description).toContain('Add a meta description');
    expect(preview.url).toBe('example.com');
  });

  it('produces a three-line text preview', () => {
    const text = previewSearchText(stateWith({ title: 'A', description: 'B' }));
    const lines = text.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('A');
    expect(lines[1]).toBe('https://example.com/blog/meta-tags-guide');
    expect(lines[2]).toBe('B');
  });
});

describe('summary text', () => {
  it('reports character counts against the budgets', () => {
    expect(summaryText(DEFAULT_STATE)).toBe(
      `Title ${DEFAULT_STATE.title.length}/60 · Description ${DEFAULT_STATE.description.length}/160`
    );
  });
});

describe('URL state serialization', () => {
  it('round-trips a complete state', () => {
    const state = stateWith({ title: 'Custom & "quoted" title', ogType: 'product' });
    const restored = deserializeState(JSON.parse(serializeState(state)));
    expect(restored.success).toBe(true);
    if (restored.success) {
      expect(restored.data).toEqual(state);
    }
    expect(roundTrips(state)).toBe(true);
  });

  it('round-trips through the tool contract', () => {
    const serialized = metaTagGeneratorTool.serialize(DEFAULT_STATE);
    const result = metaTagGeneratorTool.deserialize(JSON.parse(serialized));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(DEFAULT_STATE);
    }
  });

  it('rejects non-object payloads', () => {
    for (const bad of [null, undefined, 42, 'text', ['array']]) {
      const result = deserializeState(bad);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toMatch(/expected meta tag generator state object/);
      }
    }
  });

  it('recovers missing and malformed fields from defaults', () => {
    const result = deserializeState({ title: 'Only a title', robotsIndex: 'bogus' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Only a title');
      expect(result.data.description).toBe(DEFAULT_STATE.description);
      expect(result.data.robotsIndex).toBe(DEFAULT_STATE.robotsIndex);
      expect(result.data.ogType).toBe(DEFAULT_STATE.ogType);
      expect(result.data.twitterCard).toBe(DEFAULT_STATE.twitterCard);
    }
  });

  it('coerces non-string fields to defaults', () => {
    const result = deserializeState({ title: 123, ogImage: { a: 1 }, viewport: null });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe(DEFAULT_STATE.title);
      expect(result.data.ogImage).toBe(DEFAULT_STATE.ogImage);
      expect(result.data.viewport).toBe(DEFAULT_STATE.viewport);
    }
  });

  it('accepts valid enum values', () => {
    const result = deserializeState({
      robotsIndex: 'noindex',
      ogType: 'website',
      twitterCard: 'summary',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.robotsIndex).toBe('noindex');
      expect(result.data.ogType).toBe('website');
      expect(result.data.twitterCard).toBe('summary');
    }
  });
});

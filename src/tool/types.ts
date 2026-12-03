export type RobotsIndex = 'index' | 'noindex';
export type OgType = 'website' | 'article' | 'product';
export type TwitterCard = 'summary' | 'summary_large_image';

export interface ToolState {
  /** <title> content shown in search results. */
  title: string;
  /** meta description used for the search snippet. */
  description: string;
  /** Site name shown on social cards (og:site_name). */
  siteName: string;
  /** Base URL of the site, e.g. https://example.com */
  siteUrl: string;
  /** Page path appended to the site URL for the canonical link. */
  path: string;
  /** Comma separated keyword list. */
  keywords: string;
  /** robots index control. */
  robotsIndex: RobotsIndex;
  /** viewport meta content. */
  viewport: string;
  /** Open Graph type. */
  ogType: OgType;
  /** Open Graph image URL. */
  ogImage: string;
  /** Open Graph image width. */
  ogImageWidth: string;
  /** Open Graph image height. */
  ogImageHeight: string;
  /** Open Graph locale, e.g. en_US. */
  ogLocale: string;
  /** Twitter card type. */
  twitterCard: TwitterCard;
  /** Twitter site handle, e.g. @example. */
  twitterSite: string;
  /** Twitter creator handle, e.g. @exampledev. */
  twitterCreator: string;
}

export const TITLE_LIMIT = 60;
export const DESCRIPTION_LIMIT = 160;

export const DEFAULT_STATE: ToolState = {
  title: 'Ten Ways Meta Tags Improve Your Search Rankings — Example Co',
  description:
    'A practical guide to SEO and social meta tags: Open Graph, Twitter Cards, canonical URLs and viewport settings, with copy-ready HTML you can paste into your page head.',
  siteName: 'Example Co',
  siteUrl: 'https://example.com',
  path: '/blog/meta-tags-guide',
  keywords: 'seo, meta tags, open graph, twitter cards',
  robotsIndex: 'index',
  viewport: 'width=device-width, initial-scale=1',
  ogType: 'article',
  ogImage: 'https://example.com/images/meta-tags-guide-1200x630.jpg',
  ogImageWidth: '1200',
  ogImageHeight: '630',
  ogLocale: 'en_US',
  twitterCard: 'summary_large_image',
  twitterSite: '@exampleco',
  twitterCreator: '@exampledev',
};

export interface Preset {
  key: string;
  label: string;
  state: Partial<ToolState>;
}

export const PRESETS: Preset[] = [
  {
    key: 'blog',
    label: 'Blog post',
    state: {
      ogType: 'article',
      twitterCard: 'summary_large_image',
      robotsIndex: 'index',
      path: '/blog/my-article',
    },
  },
  {
    key: 'homepage',
    label: 'Homepage',
    state: {
      ogType: 'website',
      twitterCard: 'summary',
      robotsIndex: 'index',
      path: '/',
    },
  },
  {
    key: 'product',
    label: 'Product page',
    state: {
      ogType: 'product',
      twitterCard: 'summary_large_image',
      robotsIndex: 'index',
      path: '/products/widget',
    },
  },
  {
    key: 'private',
    label: 'Private page (noindex)',
    state: {
      robotsIndex: 'noindex',
    },
  },
];

export const ROBOTS_VALUES: RobotsIndex[] = ['index', 'noindex'];
export const OG_TYPES: OgType[] = ['website', 'article', 'product'];
export const TWITTER_CARDS: TwitterCard[] = ['summary', 'summary_large_image'];

/** HTML-escape a value for use inside a double-quoted attribute. */
export function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Absolute canonical URL, or null when no usable site URL and no path. */
export function canonicalUrl(state: Pick<ToolState, 'siteUrl' | 'path'>): string | null {
  const base = state.siteUrl.trim().replace(/\/+$/, '');
  const rawPath = state.path.trim();
  if (!base && !rawPath) return null;
  if (!base) return rawPath;
  let path = rawPath;
  if (path && !path.startsWith('/')) path = `/${path}`;
  return base + path;
}

/** Truncate to `max` chars at a word boundary where possible, appending an ellipsis. */
export function truncate(value: string, max: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  const cut = trimmed.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  const boundary = lastSpace > Math.floor(max * 0.7) ? lastSpace : max;
  return `${cut.slice(0, boundary).trimEnd()}…`;
}

/** The basic page tags: title, description, viewport, robots, canonical, keywords. */
export function buildBasicTags(state: ToolState): string[] {
  const lines: string[] = [];
  const title = state.title.trim() || 'Untitled';
  lines.push(`<title>${escapeAttr(title)}</title>`);
  if (state.description.trim()) {
    lines.push(`  <meta name="description" content="${escapeAttr(state.description.trim())}" />`);
  }
  if (state.viewport.trim()) {
    lines.push(`  <meta name="viewport" content="${escapeAttr(state.viewport.trim())}" />`);
  }
  const robots = state.robotsIndex === 'index' ? 'index, follow' : 'noindex, nofollow';
  lines.push(`  <meta name="robots" content="${robots}" />`);
  const canonical = canonicalUrl(state);
  if (canonical) {
    lines.push(`  <link rel="canonical" href="${escapeAttr(canonical)}" />`);
  }
  const keywords = state.keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  if (keywords.length > 0) {
    lines.push(`  <meta name="keywords" content="${escapeAttr(keywords.join(', '))}" />`);
  }
  return lines;
}

/** Open Graph tags. */
export function buildOpenGraph(state: ToolState): string[] {
  const lines: string[] = [];
  const title = state.title.trim() || 'Untitled';
  lines.push(`  <meta property="og:title" content="${escapeAttr(title)}" />`);
  if (state.description.trim()) {
    lines.push(
      `  <meta property="og:description" content="${escapeAttr(state.description.trim())}" />`
    );
  }
  if (state.siteName.trim()) {
    lines.push(`  <meta property="og:site_name" content="${escapeAttr(state.siteName.trim())}" />`);
  }
  lines.push(`  <meta property="og:type" content="${state.ogType}" />`);
  const canonical = canonicalUrl(state);
  if (canonical) {
    lines.push(`  <meta property="og:url" content="${escapeAttr(canonical)}" />`);
  }
  if (state.ogImage.trim()) {
    lines.push(`  <meta property="og:image" content="${escapeAttr(state.ogImage.trim())}" />`);
    if (state.ogImageWidth.trim()) {
      lines.push(
        `  <meta property="og:image:width" content="${escapeAttr(state.ogImageWidth.trim())}" />`
      );
    }
    if (state.ogImageHeight.trim()) {
      lines.push(
        `  <meta property="og:image:height" content="${escapeAttr(state.ogImageHeight.trim())}" />`
      );
    }
  }
  if (state.ogLocale.trim()) {
    lines.push(`  <meta property="og:locale" content="${escapeAttr(state.ogLocale.trim())}" />`);
  }
  return lines;
}

/** Twitter Card tags. */
export function buildTwitter(state: ToolState): string[] {
  const lines: string[] = [];
  const title = state.title.trim() || 'Untitled';
  lines.push(`  <meta name="twitter:card" content="${state.twitterCard}" />`);
  lines.push(`  <meta name="twitter:title" content="${escapeAttr(title)}" />`);
  if (state.description.trim()) {
    lines.push(
      `  <meta name="twitter:description" content="${escapeAttr(state.description.trim())}" />`
    );
  }
  if (state.twitterSite.trim()) {
    lines.push(`  <meta name="twitter:site" content="${escapeAttr(state.twitterSite.trim())}" />`);
  }
  if (state.twitterCreator.trim()) {
    lines.push(
      `  <meta name="twitter:creator" content="${escapeAttr(state.twitterCreator.trim())}" />`
    );
  }
  if (state.ogImage.trim()) {
    lines.push(`  <meta name="twitter:image" content="${escapeAttr(state.ogImage.trim())}" />`);
  }
  return lines;
}

/** Full generated head snippet: basic tags, then Open Graph, then Twitter. */
export function generateMetaTags(state: ToolState): string {
  return [...buildBasicTags(state), ...buildOpenGraph(state), ...buildTwitter(state)].join('\n');
}

export interface SearchPreview {
  title: string;
  url: string;
  description: string;
  titleOver: boolean;
  descriptionOver: boolean;
}

/** Google-style search snippet preview. */
export function previewSearch(state: ToolState): SearchPreview {
  const rawTitle = state.title.trim();
  const rawDescription = state.description.trim();
  const url = canonicalUrl(state) || state.siteUrl.trim().replace(/\/+$/, '') || 'example.com';
  return {
    title: rawTitle ? truncate(rawTitle, TITLE_LIMIT) : '(untitled)',
    url,
    description: rawDescription
      ? truncate(rawDescription, DESCRIPTION_LIMIT)
      : 'Add a meta description so search engines can show a snippet for this page.',
    titleOver: rawTitle.length > TITLE_LIMIT,
    descriptionOver: rawDescription.length > DESCRIPTION_LIMIT,
  };
}

/** Text-only version of the search snippet (for clipboard copy). */
export function previewSearchText(state: ToolState): string {
  const p = previewSearch(state);
  return `${p.title}\n${p.url}\n${p.description}`;
}

/** Compact status-bar summary with character budgets. */
export function summaryText(state: ToolState): string {
  return `Title ${state.title.length}/${TITLE_LIMIT} · Description ${state.description.length}/${DESCRIPTION_LIMIT}`;
}

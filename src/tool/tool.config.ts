import type { ToolConfig } from '@itsjust/core';

const toolConfig = {
  id: 'meta-tag-generator',
  name: 'Meta Tag Generator',
  description:
    'Generate SEO and social media meta tags (Open Graph, Twitter Cards, viewport, robots, canonical) with live preview of search and social snippets.',
  version: '1.0.0',
  exportFormats: ['json'],
  features: {
    export: true,
    autoSave: true,
    undoRedo: true,
    sidebar: true,
    statusBar: true,
    darkMode: true,
  },
  theme: {
    accent: '#f59e0b',
    accentHover: '#d97706',
    accentSubtle: 'rgba(245, 158, 11, 0.12)',
    brand: 'Meta Tag Generator',
    icon: '🏷',
  },
  shortcuts: [
    {
      title: 'Meta Tag Generator',
      shortcuts: [
        {
          keys: 'U',
          label: 'Copy HTML',
          description: 'copy the generated meta tags to the clipboard',
        },
        { keys: 'G', label: 'Copy URL', description: 'copy the canonical URL to the clipboard' },
        {
          keys: 'S',
          label: 'Copy share link',
          description: 'copy a shareable URL with the current state',
        },
      ],
    },
  ],
} satisfies ToolConfig;

export default toolConfig;

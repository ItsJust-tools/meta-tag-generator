'use client';

import React from 'react';
import {
  canonicalUrl,
  DESCRIPTION_LIMIT,
  generateMetaTags,
  PRESETS,
  previewSearch,
  TITLE_LIMIT,
  type Preset,
  type ToolState,
} from '../types';
import { inputClass, textareaClass } from '../ui-shared';

interface CanvasProps {
  state: ToolState;
  onChange: (state: ToolState) => void;
  onCopyHtml: () => void;
  onCopyUrl: () => void;
  onApplyPreset: (preset: Preset) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
      {children}
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  testid,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  testid: string;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
      {label}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        data-testid={testid}
        className={inputClass}
      />
      {hint ? (
        <span className="mt-0.5 block text-[11px] text-gray-500 dark:text-gray-400">{hint}</span>
      ) : null}
    </label>
  );
}

function CharCount({ length, limit, testid }: { length: number; limit: number; testid: string }) {
  const over = length > limit;
  return (
    <span
      className={`text-[11px] tabular-nums ${over ? 'font-semibold text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}
      data-testid={testid}
    >
      {length}/{limit}
    </span>
  );
}

export const Canvas: React.FC<CanvasProps> = ({
  state,
  onChange,
  onCopyHtml,
  onCopyUrl,
  onApplyPreset,
}) => {
  const update = (patch: Partial<ToolState>) => onChange({ ...state, ...patch });
  const output = generateMetaTags(state);
  const canonical = canonicalUrl(state);
  const search = previewSearch(state);
  const ogImageUrl = state.ogImage.trim();

  return (
    <div className="h-full overflow-y-auto" data-testid="meta-canvas">
      <div className="mx-auto grid w-full max-w-[1400px] gap-4 p-4 lg:grid-cols-2">
        {/* ── Left column: inputs ─────────────────────────────── */}
        <div className="space-y-4">
          <Section title="Page basics">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                  <span className="flex items-center justify-between">
                    <span>Title</span>
                    <CharCount
                      length={state.title.length}
                      limit={TITLE_LIMIT}
                      testid="count-title"
                    />
                  </span>
                  <input
                    type="text"
                    value={state.title}
                    onChange={(e) => update({ title: e.target.value })}
                    data-testid="input-title"
                    className={inputClass}
                    aria-label="Page title"
                  />
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                  <span className="flex items-center justify-between">
                    <span>Description</span>
                    <CharCount
                      length={state.description.length}
                      limit={DESCRIPTION_LIMIT}
                      testid="count-description"
                    />
                  </span>
                  <textarea
                    value={state.description}
                    onChange={(e) => update({ description: e.target.value })}
                    data-testid="input-description"
                    className={textareaClass}
                    aria-label="Meta description"
                    rows={3}
                  />
                </label>
              </div>
              <TextField
                label="Site name"
                value={state.siteName}
                onChange={(v) => update({ siteName: v })}
                testid="input-site-name"
              />
              <TextField
                label="Site URL"
                value={state.siteUrl}
                onChange={(v) => update({ siteUrl: v })}
                testid="input-site-url"
                placeholder="https://example.com"
              />
              <TextField
                label="Page path"
                value={state.path}
                onChange={(v) => update({ path: v })}
                testid="input-path"
                placeholder="/about"
              />
              <TextField
                label="Keywords (comma separated)"
                value={state.keywords}
                onChange={(v) => update({ keywords: v })}
                testid="input-keywords"
              />
              <TextField
                label="Viewport"
                value={state.viewport}
                onChange={(v) => update({ viewport: v })}
                testid="input-viewport"
              />
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                Robots
                <select
                  value={state.robotsIndex}
                  onChange={(e) =>
                    update({ robotsIndex: e.target.value as ToolState['robotsIndex'] })
                  }
                  data-testid="select-robots"
                  className={inputClass}
                >
                  <option value="index">index, follow</option>
                  <option value="noindex">noindex, nofollow</option>
                </select>
              </label>
            </div>
          </Section>

          <Section title="Open Graph (Facebook, LinkedIn, Slack)">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                og:type
                <select
                  value={state.ogType}
                  onChange={(e) => update({ ogType: e.target.value as ToolState['ogType'] })}
                  data-testid="select-og-type"
                  className={inputClass}
                >
                  <option value="website">website</option>
                  <option value="article">article</option>
                  <option value="product">product</option>
                </select>
              </label>
              <TextField
                label="og:image URL"
                value={state.ogImage}
                onChange={(v) => update({ ogImage: v })}
                testid="input-og-image"
                placeholder="https://example.com/og-1200x630.jpg"
              />
              <TextField
                label="og:image width"
                value={state.ogImageWidth}
                onChange={(v) => update({ ogImageWidth: v })}
                testid="input-og-image-width"
              />
              <TextField
                label="og:image height"
                value={state.ogImageHeight}
                onChange={(v) => update({ ogImageHeight: v })}
                testid="input-og-image-height"
              />
              <TextField
                label="og:locale"
                value={state.ogLocale}
                onChange={(v) => update({ ogLocale: v })}
                testid="input-og-locale"
                placeholder="en_US"
              />
            </div>
          </Section>

          <Section title="Twitter / X Cards">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                twitter:card
                <select
                  value={state.twitterCard}
                  onChange={(e) =>
                    update({ twitterCard: e.target.value as ToolState['twitterCard'] })
                  }
                  data-testid="select-twitter-card"
                  className={inputClass}
                >
                  <option value="summary">summary</option>
                  <option value="summary_large_image">summary_large_image</option>
                </select>
              </label>
              <TextField
                label="twitter:site handle"
                value={state.twitterSite}
                onChange={(v) => update({ twitterSite: v })}
                testid="input-twitter-site"
                placeholder="@exampleco"
              />
              <TextField
                label="twitter:creator handle"
                value={state.twitterCreator}
                onChange={(v) => update({ twitterCreator: v })}
                testid="input-twitter-creator"
                placeholder="@exampledev"
              />
            </div>
          </Section>

          <Section title="Presets">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sample presets">
              {PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  data-testid={`preset-${preset.key}`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </Section>
        </div>

        {/* ── Right column: output & previews ─────────────────── */}
        <div className="space-y-4">
          <Section title="Generated meta tags">
            <div className="mb-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onCopyHtml}
                data-testid="btn-copy-html"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md bg-amber-500 px-3 text-sm font-medium text-white hover:bg-amber-600"
              >
                Copy HTML <kbd className="ml-1 text-[10px] opacity-80">U</kbd>
              </button>
              <button
                type="button"
                onClick={onCopyUrl}
                disabled={!canonical}
                data-testid="btn-copy-url"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Copy canonical URL <kbd className="ml-1 text-[10px] opacity-80">G</kbd>
              </button>
            </div>
            {canonical ? (
              <p
                className="mb-2 truncate text-xs text-gray-600 dark:text-gray-300"
                data-testid="canonical-url"
              >
                {canonical}
              </p>
            ) : (
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
                Set a site URL or path to generate a canonical link.
              </p>
            )}
            <pre
              className="max-h-80 overflow-auto rounded-md bg-gray-950 p-3 text-xs leading-relaxed text-gray-100"
              data-testid="output-html"
            >
              {output}
            </pre>
          </Section>

          <Section title="Search preview (Google)">
            <div
              className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-950"
              data-testid="search-preview"
            >
              <p className="text-xs text-gray-600 dark:text-gray-400" data-testid="search-url">
                {search.url}
              </p>
              <p
                className="text-base font-medium text-blue-700 dark:text-blue-400"
                data-testid="search-title"
              >
                {search.title}
              </p>
              <p
                className="text-sm text-gray-700 dark:text-gray-300"
                data-testid="search-description"
              >
                {search.description}
              </p>
              {search.titleOver || search.descriptionOver ? (
                <p
                  className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                  data-testid="search-warnings"
                >
                  {search.titleOver && 'Title is longer than most search engines display. '}
                  {search.descriptionOver && 'Description will be truncated in search results.'}
                </p>
              ) : null}
            </div>
          </Section>

          <Section title="Social preview (Open Graph)">
            <div
              className="w-full max-w-sm overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-950"
              data-testid="og-preview"
            >
              <div
                className="flex h-36 items-center justify-center bg-gray-100 dark:bg-gray-800"
                data-testid="og-preview-image"
              >
                {ogImageUrl ? (
                  <span className="px-4 text-center text-xs text-gray-600 dark:text-gray-300">
                    {ogImageUrl}
                  </span>
                ) : (
                  <span className="text-xs text-gray-500 dark:text-gray-400">No image set</span>
                )}
              </div>
              <div className="p-3">
                {state.siteName.trim() ? (
                  <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {state.siteName.trim()}
                  </p>
                ) : null}
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {state.title.trim() || '(untitled)'}
                </p>
                <p className="line-clamp-3 text-xs text-gray-600 dark:text-gray-300">
                  {state.description.trim() || 'No description set'}
                </p>
              </div>
            </div>
          </Section>

          <Section title="Social preview (Twitter / X)">
            <div
              className="w-full max-w-sm overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-950"
              data-testid="twitter-preview"
            >
              <div className="flex items-center gap-2 p-3 pb-0">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-600 dark:bg-gray-700 dark:text-gray-200">
                  {(state.siteName.trim() || 'E').slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {state.siteName.trim() || 'Example'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {state.twitterSite.trim() || '@handle'}
                  </p>
                </div>
              </div>
              <p className="px-3 pt-2 text-sm text-gray-800 dark:text-gray-200">
                {state.title.trim() || '(untitled)'}
              </p>
              <p className="px-3 pb-2 text-xs text-gray-600 dark:text-gray-300">
                {state.description.trim() || 'No description set'}
              </p>
              <div
                className="h-20 bg-gray-100 dark:bg-gray-800"
                data-testid="twitter-preview-image"
              />
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
};

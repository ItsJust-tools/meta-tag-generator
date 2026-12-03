import type { Tool, DeserializeResult } from '@itsjust/core';
import toolConfig from './tool.config';
import {
  DEFAULT_STATE,
  ROBOTS_VALUES,
  OG_TYPES,
  TWITTER_CARDS,
  type OgType,
  type RobotsIndex,
  type ToolState,
  type TwitterCard,
} from './types';

const FIELDS = [
  'title',
  'description',
  'siteName',
  'siteUrl',
  'path',
  'keywords',
  'viewport',
  'ogImage',
  'ogImageWidth',
  'ogImageHeight',
  'ogLocale',
  'twitterSite',
  'twitterCreator',
] as const;

/** Serialize tool state into a compact JSON string for share/import. */
export function serializeState(state: ToolState): string {
  const payload: Record<string, unknown> = {};
  for (const field of FIELDS) payload[field] = state[field];
  payload.robotsIndex = state.robotsIndex;
  payload.ogType = state.ogType;
  payload.twitterCard = state.twitterCard;
  return JSON.stringify(payload);
}

function stringField(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

/**
 * Validate and recover tool state from an arbitrary payload.
 * Unknown values fall back to defaults; non-object payloads are rejected.
 */
export function deserializeState(data: unknown): DeserializeResult<ToolState> {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return {
      success: false,
      error: 'Invalid data format: expected meta tag generator state object',
    };
  }
  const v = data as Record<string, unknown>;
  const state: ToolState = { ...DEFAULT_STATE };
  state.robotsIndex = ROBOTS_VALUES.includes(v.robotsIndex as RobotsIndex)
    ? (v.robotsIndex as RobotsIndex)
    : DEFAULT_STATE.robotsIndex;
  state.ogType = OG_TYPES.includes(v.ogType as OgType)
    ? (v.ogType as OgType)
    : DEFAULT_STATE.ogType;
  state.twitterCard = TWITTER_CARDS.includes(v.twitterCard as TwitterCard)
    ? (v.twitterCard as TwitterCard)
    : DEFAULT_STATE.twitterCard;
  for (const field of FIELDS) {
    state[field] = stringField(v[field], DEFAULT_STATE[field]);
  }
  return { success: true, data: state };
}

/** True when a serialized string round-trips back to the same state. */
export function roundTrips(state: ToolState): boolean {
  try {
    const restored = deserializeState(JSON.parse(serializeState(state)));
    return restored.success && JSON.stringify(restored.data) === JSON.stringify(state);
  } catch {
    return false;
  }
}

export const metaTagGeneratorTool: Tool<ToolState> = {
  id: toolConfig.id,
  name: toolConfig.name,
  version: toolConfig.version,
  config: toolConfig,
  initialState: { ...DEFAULT_STATE },
  serialize: serializeState,
  deserialize: deserializeState,
};

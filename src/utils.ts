import type { HtmxConfig } from './types';

/**
 * Converts camelCase keys to kebab-case.
 */
export function toKebabCase(str: string) {
  return str.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

/**
 * Parses the HtmxConfig object into a set of hx-* data attributes.
 */
export function parseHtmxConfig(config?: HtmxConfig): Record<string, string> {
  if (!config) return {};

  const attrs: Record<string, string> = {};
  for (const [key, value] of Object.entries(config)) {
    if (value === undefined || value === null) continue;

    // Special case for boolean attributes
    if (typeof value === 'boolean') {
      if (value) {
        attrs[`hx-${toKebabCase(key)}`] = 'true';
      }
      continue;
    }

    // Convert object/array to JSON string (for headers, vals, etc.)
    if (typeof value === 'object') {
      attrs[`hx-${toKebabCase(key)}`] = JSON.stringify(value);
    } else {
      attrs[`hx-${toKebabCase(key)}`] = String(value);
    }
  }

  return attrs;
}

/**
 * Maps React-style event prop names to HTMX event names.
 * e.g., onHtmxAfterRequest -> htmx:after-request or htmx:afterRequest
 * HTMX documentation usually shows htmx:afterRequest but sometimes it's kebab-cased.
 * According to htmx docs, they are camelCase: htmx:afterRequest
 */
export function getHtmxEventName(propName: string): string | null {
  if (!propName.startsWith('onHtmx')) return null;
  
  // onHtmxAfterRequest -> afterRequest
  const name = propName.slice(6);
  if (!name) return null;
  
  // lowercase the first letter: afterRequest -> htmx:afterRequest
  return `htmx:${name.charAt(0).toLowerCase()}${name.slice(1)}`;
}

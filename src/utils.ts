import type { HtmxConfig, HtmxProps } from './types';

const htmxPropToConfigKey: Record<keyof HtmxProps, keyof HtmxConfig> = {
  hxGet: 'get',
  hxPost: 'post',
  hxPut: 'put',
  hxPatch: 'patch',
  hxDelete: 'delete',
  hxTarget: 'target',
  hxSwap: 'swap',
  hxTrigger: 'trigger',
  hxSelect: 'select',
  hxPushUrl: 'pushUrl',
  hxConfirm: 'confirm',
  hxDisable: 'disable',
  hxEncoding: 'encoding',
  hxExt: 'ext',
  hxHeaders: 'headers',
  hxVals: 'vals',
  hxIndicator: 'indicator',
  hxParams: 'params',
  hxBoost: 'boost',
  hxOn: 'on',
  hxPushHistory: 'pushHistory',
  hxReplaceUrl: 'replaceUrl',
  hxSelectOob: 'selectOob',
  hxSync: 'sync',
  hxValidate: 'validate',
  hxVars: 'vars',
  hxWsConnect: 'wsConnect',
  hxWsSend: 'wsSend',
  hxSseConnect: 'sseConnect',
  hxSseSwap: 'sseSwap',
};

/**
 * Converts camelCase keys to kebab-case.
 */
export function toKebabCase(str: string) {
  return str.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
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

export function getHtmxPropConfigKey(
  propName: string,
): keyof HtmxConfig | null {
  return propName in htmxPropToConfigKey
    ? htmxPropToConfigKey[propName as keyof HtmxProps]
    : null;
}

export function parseHtmxProps(
  props: Record<string, unknown>,
): Record<string, string> {
  const config = Object.entries(props).reduce((acc, [propName, value]) => {
    const configKey = getHtmxPropConfigKey(propName);
    if (configKey) {
      acc[configKey] = value as never;
    }
    return acc;
  }, {} as HtmxConfig);

  return parseHtmxConfig(config);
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

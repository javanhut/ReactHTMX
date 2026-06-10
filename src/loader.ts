export type HtmxApi = (typeof import('htmx.org'))['default'];

let instance: HtmxApi | undefined;
let pending: Promise<HtmxApi> | undefined;

/**
 * Loads HTMX in the browser. Returns undefined on the server, which
 * keeps the library safe to import during SSR (htmx.org reads browser
 * globals like `location` at module scope and crashes in Node).
 */
export function loadHtmx(): Promise<HtmxApi> | undefined {
  if (typeof window === 'undefined') return undefined;
  if (!pending) {
    pending = import('htmx.org').then((mod) => {
      instance = mod.default;
      return instance;
    });
  }
  return pending;
}

/**
 * Returns the HTMX instance if it has finished loading, otherwise
 * undefined. Prefer `loadHtmx()` when you can await.
 */
export function getHtmx(): HtmxApi | undefined {
  return instance;
}

// Start loading immediately in the browser so HTMX is ready before
// components mount.
loadHtmx();

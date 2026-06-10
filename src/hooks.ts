import { useCallback, useEffect, useRef, useState } from 'react';
import { getHtmx, loadHtmx } from './loader';
import type { HtmxEventDetail, HtmxEventHandler } from './types';

export type HtmxMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

/**
 * Adds a document-level listener for an HTMX event.
 */
export function useHtmxEvent<TEvent extends Event = CustomEvent>(
  eventName: string,
  handler: HtmxEventHandler<TEvent>,
  target?: EventTarget,
) {
  useEffect(() => {
    const resolvedTarget = target ?? document.body;
    const listener = handler as EventListener;
    resolvedTarget.addEventListener(eventName, listener);
    return () => {
      resolvedTarget.removeEventListener(eventName, listener);
    };
  }, [eventName, handler, target]);
}

/**
 * A hook that provides access to the HTMX API and helper methods.
 */
export function useHtmx() {
  /**
   * Triggers an HTMX AJAX request.
   * Equivalent to htmx.ajax(method, url, context)
   */
  const ajax = async (method: HtmxMethod, url: string, context?: unknown) => {
    const htmx = await loadHtmx();
    return htmx?.ajax(method, url, context as never);
  };

  /**
   * Processes an element or selector with HTMX.
   * Useful when you've manually added content to the DOM.
   */
  const process = async (target: string | HTMLElement) => {
    const htmx = await loadHtmx();
    htmx?.process(target);
  };

  return {
    // The HTMX instance once it has loaded in the browser; undefined
    // during SSR or before the lazy import resolves.
    htmx: getHtmx(),
    ajax,
    process,
  };
}

export type HtmxRequestError = {
  /** HTTP status code, when the request reached the server. */
  status?: number;
  /** Human-readable description of the failure. */
  message: string;
  /** The raw HTMX event that reported the failure. */
  event: CustomEvent<HtmxEventDetail>;
};

export type HtmxRequestState<T extends HTMLElement = HTMLElement> = {
  /** Attach to the element that issues HTMX requests. */
  ref: (element: T | null) => void;
  /** True while an HTMX request from the element is in flight. */
  loading: boolean;
  /** The last request failure, or null. Cleared when a new request starts. */
  error: HtmxRequestError | null;
};

/**
 * Tracks the HTMX request lifecycle of an element as React state.
 *
 * ```tsx
 * const { ref, loading, error } = useHtmxRequestState<HTMLFormElement>();
 *
 * <HTMXForm ref={ref} hxPost="/save" hxTarget="#result">
 *   <button disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
 *   {error && <p role="alert">Save failed: {error.message}</p>}
 * </HTMXForm>
 * ```
 */
export function useHtmxRequestState<
  T extends HTMLElement = HTMLElement,
>(): HtmxRequestState<T> {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<HtmxRequestError | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const ref = useCallback((element: T | null) => {
    cleanupRef.current?.();
    cleanupRef.current = null;
    if (!element) return;

    const toError = (
      event: Event,
      fallbackMessage: string,
    ): HtmxRequestError => {
      const customEvent = event as CustomEvent<HtmxEventDetail>;
      const xhr = customEvent.detail?.xhr;
      return {
        status: xhr?.status || undefined,
        message: xhr?.statusText || fallbackMessage,
        event: customEvent,
      };
    };

    const onBeforeRequest = () => {
      setLoading(true);
      setError(null);
    };
    const onAfterRequest = (event: Event) => {
      setLoading(false);
      const detail = (event as CustomEvent<HtmxEventDetail>).detail;
      if (detail?.failed) {
        setError(toError(event, 'Request failed'));
      }
    };
    const onSendError = (event: Event) => {
      setLoading(false);
      setError(toError(event, 'Network error'));
    };
    const onTimeout = (event: Event) => {
      setLoading(false);
      setError(toError(event, 'Request timed out'));
    };

    element.addEventListener('htmx:beforeRequest', onBeforeRequest);
    element.addEventListener('htmx:afterRequest', onAfterRequest);
    element.addEventListener('htmx:sendError', onSendError);
    element.addEventListener('htmx:timeout', onTimeout);

    cleanupRef.current = () => {
      element.removeEventListener('htmx:beforeRequest', onBeforeRequest);
      element.removeEventListener('htmx:afterRequest', onAfterRequest);
      element.removeEventListener('htmx:sendError', onSendError);
      element.removeEventListener('htmx:timeout', onTimeout);
    };
  }, []);

  return { ref, loading, error };
}

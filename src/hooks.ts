import htmx from 'htmx.org';
import { useEffect } from 'react';
import type { HtmxEventHandler } from './types';

export type HtmxMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

/**
 * Adds a document-level listener for an HTMX event.
 */
export function useHtmxEvent<TEvent extends Event = CustomEvent>(
  eventName: string,
  handler: HtmxEventHandler<TEvent>,
  target?: EventTarget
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
  const ajax = (
    method: HtmxMethod,
    url: string,
    context?: any
  ) => {
    return htmx.ajax(method, url, context);
  };

  /**
   * Processes an element or selector with HTMX.
   * Useful when you've manually added content to the DOM.
   */
  const process = (target: string | HTMLElement) => {
    htmx.process(target);
  };

  return {
    htmx, // Direct access to the global htmx object
    ajax,
    process,
  };
}

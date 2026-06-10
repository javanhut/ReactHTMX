import React, {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { loadHtmx } from './loader';
import type {
  HtmxConfig,
  HtmxEventHandler,
  HtmxEvents,
  HtmxProps,
} from './types';
import {
  parseHtmxConfig,
  parseHtmxProps,
  getHtmxPropConfigKey,
  getHtmxEventName,
} from './utils';

export type HtmxBoundaryProps = React.HTMLAttributes<HTMLDivElement> &
  HtmxProps &
  HtmxEvents & {
    htmx?: HtmxConfig;
    /**
     * HTML rendered into the boundary on mount (e.g. server-rendered
     * markup). After mount, content is owned entirely by HTMX swaps.
     */
    initialHTML?: string;
  };

function splitBoundaryProps(props: Record<string, unknown>) {
  const domProps: Record<string, unknown> = {};
  const eventEntries: Array<{ name: string; handler: HtmxEventHandler }> = [];
  for (const [key, value] of Object.entries(props)) {
    const eventName = getHtmxEventName(key);
    if (eventName && typeof value === 'function') {
      eventEntries.push({
        name: eventName,
        handler: value as HtmxEventHandler,
      });
    } else if (!eventName && !getHtmxPropConfigKey(key)) {
      domProps[key] = value;
    }
  }
  return { domProps, eventEntries };
}

const HtmxBoundaryInner = forwardRef<HTMLDivElement, HtmxBoundaryProps>(
  ({ htmx: htmxConfig, initialHTML, ...props }, ref) => {
    const elementRef = useRef<HTMLDivElement>(null);
    const { domProps, eventEntries } = splitBoundaryProps(props);
    const eventEntriesRef = useRef(eventEntries);
    eventEntriesRef.current = eventEntries;

    useImperativeHandle(ref, () => elementRef.current as HTMLDivElement);

    useEffect(() => {
      const el = elementRef.current;
      if (!(el instanceof HTMLElement)) return;

      let cancelled = false;
      loadHtmx()?.then((htmx) => {
        if (!cancelled) htmx.process(el);
      });

      const listeners = eventEntriesRef.current.map(({ name, handler }) => {
        const listener = (event: Event) => {
          handler(event as CustomEvent);
        };
        el.addEventListener(name, listener);
        return { name, listener };
      });

      return () => {
        cancelled = true;
        listeners.forEach(({ name, listener }) => {
          el.removeEventListener(name, listener);
        });
      };
    }, []);

    const htmxAttrs = {
      ...parseHtmxConfig(htmxConfig),
      ...parseHtmxProps(props),
    };

    return (
      <div
        {...domProps}
        {...htmxAttrs}
        ref={elementRef}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: initialHTML ?? '' }}
      />
    );
  },
);

HtmxBoundaryInner.displayName = 'HtmxBoundary';

/**
 * A container whose contents React renders exactly once and never
 * reconciles again, making it a safe target for HTMX swaps inside a
 * React tree. Without a boundary, a parent re-render makes React
 * reconcile the container's children and discard whatever HTMX swapped
 * in. `HtmxBoundary` never re-renders, so swapped content survives any
 * parent state change.
 *
 * ```tsx
 * <HTMXButton hxGet="/fragment" hxTarget="#panel">Load</HTMXButton>
 * <HtmxBoundary id="panel" initialHTML="<p>Empty</p>" />
 * ```
 *
 * Note: because the boundary intentionally never re-renders, prop
 * changes after mount are ignored. Use a `key` to force a remount when
 * you need new props applied.
 */
export const HtmxBoundary = memo(HtmxBoundaryInner, () => true);

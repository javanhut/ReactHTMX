import React, {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  useMemo,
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
  getHtmxEventName,
  getHtmxPropConfigKey,
} from './utils';

export type HTMXProps<T> = T & {
  htmx?: HtmxConfig;
} & HtmxProps &
  HtmxEvents;

export function createHTMXComponent<
  TTag extends keyof React.JSX.IntrinsicElements & string,
  TElement = TTag extends keyof HTMLElementTagNameMap
    ? HTMLElementTagNameMap[TTag]
    : HTMLElement,
>(tag: TTag) {
  const Component = forwardRef<
    TElement,
    HTMXProps<React.JSX.IntrinsicElements[TTag]>
  >(({ htmx: htmxConfig, children, ...props }, ref) => {
    const elementRef = useRef<TElement>(null);
    const eventHandlersRef = useRef<Record<string, HtmxEventHandler>>({});
    const eventEntries = useMemo(() => {
      return Object.entries(props)
        .map(([propName, handler]) => ({
          name: getHtmxEventName(propName),
          handler,
        }))
        .filter(
          (entry): entry is { name: string; handler: HtmxEventHandler } => {
            return Boolean(entry.name) && typeof entry.handler === 'function';
          },
        );
    }, [props]);
    const eventNames = useMemo(() => {
      return Array.from(new Set(eventEntries.map(({ name }) => name))).sort();
    }, [eventEntries]);
    const eventNamesKey = eventNames.join('|');
    const filteredProps = useMemo(() => {
      return Object.entries(props).reduce(
        (acc, [key, value]) => {
          if (!getHtmxEventName(key) && !getHtmxPropConfigKey(key)) {
            acc[key] = value;
          }
          return acc;
        },
        {} as Record<string, unknown>,
      );
    }, [props]);
    const htmxAttrs = {
      ...parseHtmxConfig(htmxConfig),
      ...parseHtmxProps(props),
    };
    const htmxAttrsKey = JSON.stringify(htmxAttrs);

    eventHandlersRef.current = eventEntries.reduce(
      (handlers, { name, handler }) => {
        handlers[name] = handler;
        return handlers;
      },
      {} as Record<string, HtmxEventHandler>,
    );

    // Use useImperativeHandle to support both the passed ref and our internal ref
    useImperativeHandle(ref, () => elementRef.current as TElement);

    // Effect to process the element with HTMX when it mounts or when config changes
    useEffect(() => {
      const el = elementRef.current;
      if (!(el instanceof HTMLElement)) return;
      let cancelled = false;
      loadHtmx()?.then((htmx) => {
        if (!cancelled) htmx.process(el);
      });
      return () => {
        cancelled = true;
      };
    }, [htmxAttrsKey]);

    // Effect to manage HTMX event listeners
    useEffect(() => {
      const el = elementRef.current;
      if (!(el instanceof HTMLElement)) return;

      const listeners = eventNames.map((name) => {
        const listener = (event: Event) => {
          eventHandlersRef.current[name]?.(event as CustomEvent);
        };
        el.addEventListener(name, listener);
        return { name, listener };
      });

      return () => {
        listeners.forEach(({ name, listener }) => {
          el.removeEventListener(name, listener);
        });
      };
    }, [eventNamesKey]);

    return React.createElement(
      tag as string,
      {
        ...filteredProps,
        ...htmxAttrs,
        ref: elementRef,
      },
      children,
    );
  });

  Component.displayName = `HTMX${tag.charAt(0).toUpperCase()}${tag.slice(1)}`;
  return Component;
}

const componentCache = new Map<string, React.ElementType>();

export type PolymorphicHTMXProps<
  TTag extends keyof React.JSX.IntrinsicElements,
> = HTMXProps<React.JSX.IntrinsicElements[TTag]> & {
  /** The element to render. Defaults to 'div'. */
  as?: TTag;
};

/**
 * A polymorphic HTMX component that renders any HTML element via the
 * `as` prop, so you are not limited to the pre-built wrappers.
 *
 * ```tsx
 * <HTMX as="article" hxGet="/article/1" hxTrigger="revealed" />
 * ```
 */
export function HTMX<
  TTag extends keyof React.JSX.IntrinsicElements & string = 'div',
>({ as, ...props }: PolymorphicHTMXProps<TTag>) {
  const tag = (as ?? 'div') as TTag;
  let Component = componentCache.get(tag);
  if (!Component) {
    Component = createHTMXComponent(tag) as React.ElementType;
    componentCache.set(tag, Component);
  }
  return React.createElement(Component, props as Record<string, unknown>);
}

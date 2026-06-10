# API Reference

## Components

React-HTMX exports HTMX-enabled wrappers for common HTML elements:

- `HTMXForm`
- `HTMXButton`
- `HTMXDiv`
- `HTMXAnchor`
- `HTMXInput`
- `HTMXSelect`
- `HTMXTextarea`
- `HTMXSection`
- `HTMXMain`
- `HTMXHeader`
- `HTMXFooter`
- `HTMXNav`
- `HTMXSpan`
- `HTMXUl`
- `HTMXOl`
- `HTMXLi`

Each component accepts normal React props for that element, plus:

- `htmx?: HtmxConfig`
- shorthand HTMX props such as `hxPost`, `hxTarget`, and `hxSwap`
- React-style HTMX event props such as `onHtmxAfterRequest`

## `HTMX` (polymorphic)

Renders any HTML element with the full React-HTMX prop surface via the `as`
prop (defaults to `div`). Use it for elements without a prebuilt wrapper.

```tsx
import { HTMX } from 'reacthtmx';

<HTMX as="article" hxGet="/article/1" hxTrigger="revealed" />;
```

## `HtmxBoundary`

A `div` whose contents React renders exactly once and never reconciles
again, making it a safe target for HTMX swaps inside a React tree. Without
a boundary, a parent re-render makes React reconcile the container's
children and discard whatever HTMX swapped in.

```tsx
import { HTMXButton, HtmxBoundary } from 'reacthtmx';

<HTMXButton hxGet="/fragment" hxTarget="#panel">Load</HTMXButton>
<HtmxBoundary
  id="panel"
  initialHTML="<p>Nothing loaded yet</p>"
  onHtmxAfterSwap={(event) => console.log('swapped', event.detail)}
/>
```

Props:

- `initialHTML?: string` — HTML rendered into the boundary on mount. After
  mount, content is owned entirely by HTMX swaps.
- `htmx?: HtmxConfig`, shorthand `hx*` props, and `onHtmx*` event props —
  same as the prebuilt components.

Because the boundary intentionally never re-renders, prop changes after
mount are ignored. Pass a new `key` to force a remount when you need new
props applied.

## Shorthand HTMX Props

Shorthand props are the recommended API for common inline HTMX behavior.

```tsx
<HTMXForm hxPost="/save" hxTarget="#result" hxSwap="innerHTML" />
```

Common shorthand props:

- `hxGet`
- `hxPost`
- `hxPut`
- `hxPatch`
- `hxDelete`
- `hxTarget`
- `hxSwap`
- `hxTrigger`
- `hxSelect`
- `hxPushUrl`
- `hxConfirm`
- `hxEncoding`
- `hxExt`
- `hxHeaders`
- `hxVals`
- `hxIndicator`
- `hxParams`
- `hxBoost`
- `hxReplaceUrl`
- `hxSelectOob`
- `hxSync`
- `hxValidate`
- `hxWsConnect`
- `hxWsSend`
- `hxSseConnect`
- `hxSseSwap`

## `htmx` Prop

The `htmx` prop maps supported keys to `hx-*` attributes. It is useful when you want to group configuration in one object.

```tsx
<HTMXDiv
  htmx={{
    get: '/items',
    target: '#items',
    swap: 'innerHTML',
  }}
/>
```

If shorthand props and `htmx` set the same attribute, the shorthand prop wins.

```tsx
<HTMXDiv htmx={{ get: '/from-config' }} hxGet="/from-prop" />
```

Common keys:

- `get`
- `post`
- `put`
- `patch`
- `delete`
- `target`
- `swap`
- `trigger`
- `select`
- `pushUrl`
- `confirm`
- `encoding`
- `ext`
- `headers`
- `vals`
- `indicator`
- `params`
- `boost`
- `replaceUrl`
- `selectOob`
- `sync`
- `validate`
- `wsConnect`
- `wsSend`
- `sseConnect`
- `sseSwap`

## Public Types

React-HTMX exports types for custom components, reusable config objects, and event handlers.

```tsx
import type {
  HTMXProps,
  HtmxConfig,
  HtmxEvent,
  HtmxEventDetail,
  HtmxEventHandler,
  HtmxProps,
  HtmxRequestValues,
  HtmxSwapStyle,
} from 'reacthtmx';
```

### `HtmxConfig`

Use `HtmxConfig` when you want to build a reusable grouped config object.

```tsx
import type { HtmxConfig } from 'reacthtmx';

const saveConfig: HtmxConfig = {
  post: '/save',
  target: '#status',
  swap: 'innerHTML',
  headers: {
    'X-Requested-From': 'settings-form',
  },
  vals: {
    source: 'profile',
  },
};
```

### `HtmxProps`

`HtmxProps` is the shorthand prop surface: `hxPost`, `hxTarget`, `hxSwap`, `hxVals`, and related props.

```tsx
import type { HtmxProps } from 'reacthtmx';

const props: HtmxProps = {
  hxPost: '/save',
  hxTarget: '#status',
};
```

### `HTMXProps<T>`

Use `HTMXProps<T>` when building your own component that accepts normal props plus React-HTMX props.

```tsx
import type { HTMXProps } from 'reacthtmx';

type SavePanelProps = HTMXProps<{
  title: string;
}>;

export function SavePanel({ title, hxPost, hxTarget }: SavePanelProps) {
  return (
    <section>
      <h2>{title}</h2>
      <button hx-post={hxPost} hx-target={hxTarget}>
        Save
      </button>
    </section>
  );
}
```

### `HtmxEvent`

HTMX event props receive a typed custom event. The `detail` field includes common HTMX event fields and allows additional HTMX-specific keys.

```tsx
import type { HtmxEvent } from 'reacthtmx';

function handleAfterRequest(event: HtmxEvent) {
  console.log(event.detail.xhr?.status);
  console.log(event.detail.successful);
}
```

### `HtmxEventHandler`

Use `HtmxEventHandler` for reusable event callbacks.

```tsx
import type { HtmxEventHandler } from 'reacthtmx';

const handleError: HtmxEventHandler = (event) => {
  console.error(event.detail.xhr?.status);
};
```

## Event Props

React-HTMX maps props beginning with `onHtmx` to native HTMX events.

```tsx
<HTMXForm
  hxPost="/save"
  onHtmxBeforeRequest={(event) => {
    console.log('before request', event.detail);
  }}
  onHtmxAfterSwap={(event) => {
    console.log('after swap', event.detail);
  }}
/>
```

Examples:

- `onHtmxBeforeRequest` maps to `htmx:beforeRequest`
- `onHtmxAfterRequest` maps to `htmx:afterRequest`
- `onHtmxBeforeSwap` maps to `htmx:beforeSwap`
- `onHtmxAfterSwap` maps to `htmx:afterSwap`
- `onHtmxResponseError` maps to `htmx:responseError`

## `createHTMXComponent(tag)`

Creates a wrapped intrinsic element.

```tsx
import { createHTMXComponent } from 'reacthtmx';

const HTMXAside = createHTMXComponent('aside');
```

## `useHtmx()`

Returns access to the HTMX object and small imperative helpers.

```tsx
import { useHtmx } from 'reacthtmx';

const { htmx, ajax, process } = useHtmx();
```

`htmx` is the HTMX instance once it has loaded in the browser, and
`undefined` during SSR or before the lazy import resolves. The `ajax` and
`process` helpers await the load internally, so they are always safe to
call.

### `ajax(method, url, context?)`

Awaits the HTMX load, then calls `htmx.ajax`. Returns a promise.

```tsx
await ajax('post', '/refresh', { target: '#panel' });
```

### `process(target)`

Awaits the HTMX load, then calls `htmx.process`. Returns a promise.

```tsx
await process(document.body);
```

## `useHtmxRequestState()`

Tracks the HTMX request lifecycle of an element as React state. Attach the
returned `ref` to the element that issues HTMX requests.

```tsx
import { HTMXForm, useHtmxRequestState } from 'reacthtmx';

export function SaveForm() {
  const { ref, loading, error } = useHtmxRequestState<HTMLFormElement>();

  return (
    <HTMXForm ref={ref} hxPost="/save" hxTarget="#result">
      <button disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
      {error && <p role="alert">Save failed: {error.message}</p>}
      <div id="result" />
    </HTMXForm>
  );
}
```

Returns:

- `ref` — callback ref to attach to the requesting element
- `loading: boolean` — true while a request from the element is in flight
- `error: HtmxRequestError | null` — the last failure (`status`, `message`,
  and the raw `event`), cleared when a new request starts

Failures are reported for failed responses (`htmx:afterRequest` with
`failed: true`), network errors (`htmx:sendError`), and timeouts
(`htmx:timeout`).

## `loadHtmx()` / `getHtmx()`

React-HTMX loads HTMX lazily in the browser so that importing the library
never crashes server rendering. `loadHtmx()` returns a promise for the
HTMX instance in the browser and `undefined` on the server. `getHtmx()`
returns the instance synchronously once loaded, otherwise `undefined`.

```tsx
import { loadHtmx } from 'reacthtmx';

const htmx = await loadHtmx();
htmx?.trigger('#panel', 'refresh');
```

## `useHtmxEvent(eventName, handler, target?)`

Adds a native HTMX event listener and removes it when the component unmounts.

```tsx
import { useHtmxEvent } from 'reacthtmx';

export function ErrorReporter() {
  useHtmxEvent('htmx:responseError', (event) => {
    console.error(event.detail);
  });

  return null;
}
```

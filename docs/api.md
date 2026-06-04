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

### `ajax(method, url, context?)`

Calls `htmx.ajax`.

```tsx
ajax('post', '/refresh', { target: '#panel' });
```

### `process(target)`

Calls `htmx.process`.

```tsx
process(document.body);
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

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
- React-style HTMX event props such as `onHtmxAfterRequest`

## `htmx` Prop

The `htmx` prop maps supported keys to `hx-*` attributes.

```tsx
<HTMXDiv
  htmx={{
    get: '/items',
    target: '#items',
    swap: 'innerHTML',
  }}
/>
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

## Event Props

React-HTMX maps props beginning with `onHtmx` to native HTMX events.

```tsx
<HTMXForm
  htmx={{ post: '/save' }}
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

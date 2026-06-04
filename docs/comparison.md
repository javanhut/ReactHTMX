# Traditional HTMX vs React-HTMX

React-HTMX does not replace HTMX. It gives React applications a typed, React-friendly way to declare HTMX behavior while still using HTMX's server-driven HTML model.

## Main Difference

Traditional HTMX puts behavior directly in HTML attributes:

```html
<form hx-post="/signup" hx-target="#signup-result" hx-swap="innerHTML">
  <input name="email" type="email" required />
  <button type="submit">Join</button>
</form>
```

React-HTMX puts the same behavior in typed React props:

```tsx
import { HTMXForm } from 'reacthtmx';

<HTMXForm hxPost="/signup" hxTarget="#signup-result" hxSwap="innerHTML">
  <input name="email" type="email" required />
  <button type="submit">Join</button>
</HTMXForm>;
```

## Feature Comparison

| Area                    | Traditional HTMX                                 | React-HTMX                                         |
| :---------------------- | :----------------------------------------------- | :------------------------------------------------- |
| Attribute syntax        | `hx-post`, `hx-target`, `hx-swap`                | `hxPost`, `hxTarget`, `hxSwap` or `htmx={{ ... }}` |
| Type checking           | String attributes only                           | TypeScript definitions for supported config keys   |
| Event listeners         | `addEventListener('htmx:afterRequest', handler)` | `onHtmxAfterRequest={handler}`                     |
| Global events           | Add/remove DOM listeners manually                | `useHtmxEvent('htmx:afterRequest', handler)`       |
| Dynamic React rendering | Often requires manual `htmx.process()`           | Wrapper processes the mounted element              |
| Escape hatch            | Direct `htmx` import                             | `useHtmx().htmx`                                   |
| Server contract         | Server returns HTML                              | Server returns HTML                                |

## Attribute Mapping

React-HTMX maps `hx*` shorthand props and camelCase grouped config keys to kebab-case HTMX attributes.

| React-HTMX               | Traditional HTMX           |
| :----------------------- | :------------------------- |
| `hxGet="/items"`         | `hx-get="/items"`          |
| `hxPost="/items"`        | `hx-post="/items"`         |
| `hxPut="/items/1"`       | `hx-put="/items/1"`        |
| `hxPatch="/items/1"`     | `hx-patch="/items/1"`      |
| `hxDelete="/items/1"`    | `hx-delete="/items/1"`     |
| `hxTarget="#result"`     | `hx-target="#result"`      |
| `hxSwap="outerHTML"`     | `hx-swap="outerHTML"`      |
| `hxPushUrl={true}`       | `hx-push-url="true"`       |
| `hxSelectOob="#alerts"`  | `hx-select-oob="#alerts"`  |
| `hxWsConnect="/ws"`      | `hx-ws-connect="/ws"`      |
| `hxSseConnect="/events"` | `hx-sse-connect="/events"` |

Objects are serialized for attributes such as `hx-vals` and `hx-headers`.

```tsx
<HTMXButton
  hxPost="/archive"
  hxVals={{ source: 'inbox' }}
  hxHeaders={{ 'X-Requested-From': 'reacthtmx' }}
>
  Archive
</HTMXButton>
```

Equivalent traditional HTMX:

```html
<button
  hx-post="/archive"
  hx-vals='{"source":"inbox"}'
  hx-headers='{"X-Requested-From":"reacthtmx"}'
>
  Archive
</button>
```

## Event Handling

Traditional HTMX:

```ts
const form = document.querySelector('#signup-form');

form?.addEventListener('htmx:afterRequest', (event) => {
  console.log(event);
});
```

React-HTMX:

```tsx
<HTMXForm
  id="signup-form"
  hxPost="/signup"
  hxTarget="#signup-result"
  onHtmxAfterRequest={(event) => {
    console.log(event);
  }}
/>
```

For global events, use `useHtmxEvent`.

```tsx
import { useHtmxEvent } from 'reacthtmx';

export function RequestLogger() {
  useHtmxEvent('htmx:afterRequest', (event) => {
    console.log(event.detail);
  });

  return null;
}
```

## Lifecycle Behavior

With traditional HTMX, dynamically inserted HTML may need to be processed manually:

```ts
import htmx from 'htmx.org';

htmx.process(element);
```

React-HTMX calls `htmx.process()` for the wrapped element after React mounts it, and again when the generated `hx-*` attributes change.

```tsx
<HTMXDiv hxGet="/panel" hxTrigger="load" />
```

## Shorthand Props vs Grouped Config

Use shorthand props for common inline behavior:

```tsx
<HTMXForm hxPost="/save" hxTarget="#result" hxSwap="innerHTML" />
```

Use the grouped `htmx` prop when you prefer one object, especially for config objects built elsewhere:

```tsx
const saveConfig = {
  post: '/save',
  target: '#result',
  swap: 'innerHTML',
};

<HTMXForm htmx={saveConfig} />;
```

If both styles set the same attribute, the shorthand prop wins:

```tsx
<HTMXForm htmx={{ post: '/from-config' }} hxPost="/from-prop" />
```

## When to Use Traditional HTMX

Traditional HTMX is usually better when:

- The page is mostly server-rendered HTML.
- You are not using React for the area of the page with HTMX behavior.
- You want the smallest possible client-side abstraction.
- Your team already writes and reviews HTMX attributes directly in templates.

## When to Use React-HTMX

React-HTMX is useful when:

- You already render UI with React.
- You want HTMX behavior declared alongside React props.
- You want TypeScript autocomplete for common HTMX options.
- You want React-style event props instead of manual DOM listener wiring.
- You want mounted React elements processed automatically by HTMX.

## What React-HTMX Does Not Change

React-HTMX does not change the HTMX request model. Your server should still return HTML fragments for swaps.

It also does not turn HTMX into a JSON state management layer. If your endpoint returns JSON that React needs to own, use normal React data fetching instead.

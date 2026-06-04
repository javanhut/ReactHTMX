# Traditional HTMX vs React-HTMX

React-HTMX does not replace HTMX. It gives React applications a typed, React-friendly way to declare HTMX behavior while still using HTMX's server-driven HTML model.

## Main Difference

Traditional HTMX puts behavior directly in HTML attributes:

```html
<form hx-post="/signup" hx-target="#signup-result" hx-swap="innerHTML">
  <input name="email" type="email" required>
  <button type="submit">Join</button>
</form>
```

React-HTMX puts the same behavior in a typed `htmx` prop:

```tsx
import { HTMXForm } from 'reacthtmx';

<HTMXForm
  htmx={{
    post: '/signup',
    target: '#signup-result',
    swap: 'innerHTML',
  }}
>
  <input name="email" type="email" required />
  <button type="submit">Join</button>
</HTMXForm>
```

## Feature Comparison

| Area | Traditional HTMX | React-HTMX |
| :--- | :--- | :--- |
| Attribute syntax | `hx-post`, `hx-target`, `hx-swap` | `htmx={{ post, target, swap }}` |
| Type checking | String attributes only | TypeScript definitions for supported config keys |
| Event listeners | `addEventListener('htmx:afterRequest', handler)` | `onHtmxAfterRequest={handler}` |
| Global events | Add/remove DOM listeners manually | `useHtmxEvent('htmx:afterRequest', handler)` |
| Dynamic React rendering | Often requires manual `htmx.process()` | Wrapper processes the mounted element |
| Escape hatch | Direct `htmx` import | `useHtmx().htmx` |
| Server contract | Server returns HTML | Server returns HTML |

## Attribute Mapping

React-HTMX maps camelCase config keys to kebab-case HTMX attributes.

| React-HTMX | Traditional HTMX |
| :--- | :--- |
| `htmx={{ get: '/items' }}` | `hx-get="/items"` |
| `htmx={{ post: '/items' }}` | `hx-post="/items"` |
| `htmx={{ put: '/items/1' }}` | `hx-put="/items/1"` |
| `htmx={{ patch: '/items/1' }}` | `hx-patch="/items/1"` |
| `htmx={{ delete: '/items/1' }}` | `hx-delete="/items/1"` |
| `htmx={{ target: '#result' }}` | `hx-target="#result"` |
| `htmx={{ swap: 'outerHTML' }}` | `hx-swap="outerHTML"` |
| `htmx={{ pushUrl: true }}` | `hx-push-url="true"` |
| `htmx={{ selectOob: '#alerts' }}` | `hx-select-oob="#alerts"` |
| `htmx={{ wsConnect: '/ws' }}` | `hx-ws-connect="/ws"` |
| `htmx={{ sseConnect: '/events' }}` | `hx-sse-connect="/events"` |

Objects are serialized for attributes such as `hx-vals` and `hx-headers`.

```tsx
<HTMXButton
  htmx={{
    post: '/archive',
    vals: { source: 'inbox' },
    headers: { 'X-Requested-From': 'reacthtmx' },
  }}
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
  htmx={{ post: '/signup', target: '#signup-result' }}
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
<HTMXDiv htmx={{ get: '/panel', trigger: 'load' }} />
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

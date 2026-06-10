# React-HTMX

A lightweight React wrapper for HTMX. React-HTMX maps typed React props to `hx-*` attributes, attaches HTMX lifecycle events with React-style props, and exposes small hooks for imperative HTMX calls.

## Highlights

- **Typed `hx-*` props** — `hxPost`, `hxTarget`, `hxSwap`, and friends on prebuilt components, or any element via `<HTMX as="...">`.
- **React-style HTMX events** — `onHtmxAfterRequest`, `onHtmxBeforeSwap`, etc., attached and cleaned up automatically.
- **`useHtmxRequestState`** — HTMX request lifecycle as React state (`loading`, `error`), no manual event wiring.
- **`HtmxBoundary`** — a swap-safe container React never reconciles, so HTMX-swapped content survives React re-renders.
- **SSR-safe** — HTMX is lazy-loaded in the browser only, so importing React-HTMX never crashes server rendering (Next.js, Remix, etc.).
- **Ships compiled ESM + type declarations** — works out of the box with Vite, Next.js, webpack, and Bun.

## Installation

Install React-HTMX and HTMX:

```bash
bun add reacthtmx htmx.org
```

With npm:

```bash
npm install reacthtmx htmx.org
```

With pnpm:

```bash
pnpm add reacthtmx htmx.org
```

With yarn:

```bash
yarn add reacthtmx htmx.org
```

## Requirements

- React 18 or 19
- React DOM 18 or 19
- HTMX 2

## Syntax

React-HTMX maps React props to HTMX attributes:

```tsx
import { HTMXForm } from 'reacthtmx';

<HTMXForm hxPost="/signup" hxTarget="#result" hxSwap="innerHTML" />;
```

For grouped config, use the `htmx` prop:

```tsx
<HTMXForm htmx={{ post: '/signup', target: '#result', swap: 'innerHTML' }} />
```

## Import in a React Project

Import React-HTMX directly from `reacthtmx` in any React component:

```tsx
import { HTMXForm, HTMXButton, useHtmxEvent } from 'reacthtmx';
```

Then use the exported components in JSX:

```tsx
export function SignupForm() {
  return (
    <HTMXForm hxPost="/signup" hxTarget="#result">
      <input name="email" type="email" required />
      <HTMXButton type="submit">Join</HTMXButton>
      <div id="result" />
    </HTMXForm>
  );
}
```

## Request State as React State

`useHtmxRequestState` turns the HTMX request lifecycle into ordinary React state:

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

## Swap-Safe Containers

When HTMX swaps content into DOM that React owns, the next React re-render
discards it. `HtmxBoundary` renders a container once and never reconciles
its children again, so swapped content survives any parent state change:

```tsx
import { HTMXButton, HtmxBoundary } from 'reacthtmx';

<HTMXButton hxGet="/fragment" hxTarget="#panel">Load</HTMXButton>
<HtmxBoundary id="panel" initialHTML="<p>Nothing loaded yet</p>" />
```

## Any Element

Use the polymorphic `HTMX` component for elements without a prebuilt wrapper:

```tsx
import { HTMX } from 'reacthtmx';

<HTMX as="article" hxGet="/article/1" hxTrigger="revealed" />;
```

## Server-Side Rendering

React-HTMX is safe to import during SSR. HTMX itself reads browser globals
at import time, so React-HTMX loads it lazily in the browser only —
components render their `hx-*` attributes on the server and HTMX activates
them after hydration. No `next/dynamic` workarounds needed.

## Documentation

- [Documentation Index](./docs/README.md)
- [Importing into a React Project](./docs/react-setup.md)
- [How To Examples](./docs/how-to.md)
- [Traditional HTMX vs React-HTMX](./docs/comparison.md)
- [API Reference](./docs/api.md)

## Development

```bash
bun install
bun run format
bun run format:check
bun test
bun run test:jest
bun run coverage
bun run typecheck
```

The repository includes a Husky pre-commit hook that runs formatting checks, Bun tests, Jest tests, and TypeScript typechecking before a commit.

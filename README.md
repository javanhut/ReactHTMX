# React-HTMX

A lightweight React wrapper for HTMX. React-HTMX maps typed React props to `hx-*` attributes, attaches HTMX lifecycle events with React-style props, and exposes small hooks for imperative HTMX calls.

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

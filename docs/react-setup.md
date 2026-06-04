# Importing into a React Project

React-HTMX is used like a normal React component library. Install it with `htmx.org`, then import the components or hooks you need from `reacthtmx`.

## Install

```bash
npm install reacthtmx htmx.org
```

With Bun:

```bash
bun add reacthtmx htmx.org
```

With pnpm:

```bash
pnpm add reacthtmx htmx.org
```

With yarn:

```bash
yarn add reacthtmx htmx.org
```

## Import Components

```tsx
import { HTMXForm, HTMXButton, HTMXDiv } from 'reacthtmx';
```

Use them in JSX:

```tsx
export function SignupForm() {
  return (
    <>
      <HTMXForm
        hxPost="/signup"
        hxTarget="#signup-result"
        hxSwap="innerHTML"
      >
        <input name="email" type="email" required />
        <HTMXButton type="submit">Join</HTMXButton>
      </HTMXForm>

      <HTMXDiv id="signup-result" />
    </>
  );
}
```

## Vite React Example

`src/main.tsx`:

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { SignupForm } from './SignupForm';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SignupForm />
  </React.StrictMode>
);
```

`src/SignupForm.tsx`:

```tsx
import { HTMXForm } from 'reacthtmx';

export function SignupForm() {
  return (
    <>
      <HTMXForm hxPost="/signup" hxTarget="#signup-result">
        <input name="email" type="email" required />
        <button type="submit">Join</button>
      </HTMXForm>

      <div id="signup-result" />
    </>
  );
}
```

## Next.js App Router Example

React-HTMX components use browser effects, so put them in a client component.

`app/signup/SignupForm.tsx`:

```tsx
'use client';

import { HTMXForm } from 'reacthtmx';

export function SignupForm() {
  return (
    <>
      <HTMXForm hxPost="/api/signup" hxTarget="#signup-result">
        <input name="email" type="email" required />
        <button type="submit">Join</button>
      </HTMXForm>

      <div id="signup-result" />
    </>
  );
}
```

`app/signup/page.tsx`:

```tsx
import { SignupForm } from './SignupForm';

export default function Page() {
  return <SignupForm />;
}
```

## Import Hooks

Use `useHtmxEvent` for global HTMX events:

```tsx
import { useHtmxEvent } from 'reacthtmx';

export function RequestLogger() {
  useHtmxEvent('htmx:afterRequest', (event) => {
    console.log(event.detail.xhr?.status);
  });

  return null;
}
```

Use `useHtmx` for imperative HTMX access:

```tsx
import { useHtmx } from 'reacthtmx';

export function RefreshButton() {
  const { ajax } = useHtmx();

  return (
    <button
      type="button"
      onClick={() => ajax('get', '/preview', { target: '#preview' })}
    >
      Refresh
    </button>
  );
}
```

## TypeScript Imports

Import public types with `import type`.

```tsx
import type { HTMXProps, HtmxConfig, HtmxEvent } from 'reacthtmx';
```

Example:

```tsx
import type { HtmxEvent } from 'reacthtmx';

function handleRequest(event: HtmxEvent) {
  console.log(event.detail.xhr?.status);
}
```

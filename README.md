# React-HTMX

A lightweight React wrapper for HTMX. Use HTMX's powerful server-driven hypermedia features within your React components with full type safety and a React-friendly API.

## Installation

```bash
bun add reacthtmx htmx.org
# or
npm install reacthtmx htmx.org
```

## Usage

### Basic Example

```tsx
import { HTMXForm, HTMXButton } from 'reacthtmx';

function MyComponent() {
  return (
    <div>
      <HTMXForm 
        htmx={{ 
          post: '/api/submit', 
          target: '#result',
          swap: 'innerHTML'
        }}
        onHtmxAfterRequest={(e) => console.log('Request finished!', e)}
      >
        <input name="email" type="email" />
        <button type="submit">Submit</button>
      </HTMXForm>

      <div id="result">
        {/* HTMX will swap content here */}
      </div>
    </div>
  );
}
```

### Advanced Configuration

The `htmx` prop accepts a typed object with all common HTMX attributes (camelCase). Objects and arrays are automatically stringified for HTMX.

```tsx
<HTMXDiv
  htmx={{
    get: '/api/search',
    trigger: 'keyup changed delay:500ms',
    target: '#search-results',
    vals: { category: 'books' }, // Automatically JSON stringified
    headers: { 'X-Custom-Header': 'value' }
  }}
>
  Search results...
</HTMXDiv>
```

### Event Handling

All HTMX events are available as React-style props:

- `onHtmxBeforeRequest`
- `onHtmxAfterRequest`
- `onHtmxBeforeSwap`

## How To

### Submit a form and swap the response into a target

Use an `HTMXForm` when the server returns HTML that should replace part of the page.

```tsx
import { HTMXForm } from 'reacthtmx';

export function SignupForm() {
  return (
    <>
      <HTMXForm
        htmx={{
          post: '/signup',
          target: '#signup-result',
          swap: 'innerHTML',
        }}
      >
        <label>
          Email
          <input name="email" type="email" required />
        </label>

        <button type="submit">Join</button>
      </HTMXForm>

      <div id="signup-result" />
    </>
  );
}
```

### Load content when a component mounts

Use `trigger: 'load'` for server-rendered fragments that should appear as soon as the element is processed.

```tsx
import { HTMXDiv } from 'reacthtmx';

export function AccountSummary() {
  return (
    <HTMXDiv
      htmx={{
        get: '/account/summary',
        trigger: 'load',
        swap: 'innerHTML',
      }}
    />
  );
}
```

### Build live search

Attach HTMX behavior to an input and target a results container.

```tsx
import { HTMXInput } from 'reacthtmx';

export function SearchBox() {
  return (
    <>
      <HTMXInput
        name="q"
        type="search"
        placeholder="Search"
        htmx={{
          get: '/search',
          trigger: 'keyup changed delay:300ms',
          target: '#search-results',
          swap: 'innerHTML',
        }}
      />

      <div id="search-results" />
    </>
  );
}
```

### Send JSON values or headers

Use `vals` and `headers` when the server needs extra request data. Objects are serialized to JSON for HTMX.

```tsx
import { HTMXButton } from 'reacthtmx';

export function ArchiveButton({ id }: { id: string }) {
  return (
    <HTMXButton
      type="button"
      htmx={{
        post: `/messages/${id}/archive`,
        target: `#message-${id}`,
        swap: 'outerHTML',
        vals: { source: 'inbox' },
        headers: { 'X-Requested-From': 'reacthtmx' },
      }}
    >
      Archive
    </HTMXButton>
  );
}
```

### React to HTMX lifecycle events

Use React-style event props for element-specific HTMX events.

```tsx
import { HTMXForm } from 'reacthtmx';

export function ProfileForm() {
  return (
    <HTMXForm
      htmx={{
        put: '/profile',
        target: '#profile-status',
      }}
      onHtmxBeforeRequest={() => {
        console.log('Saving profile');
      }}
      onHtmxAfterRequest={(event) => {
        console.log('Profile request finished', event.detail);
      }}
    >
      <input name="displayName" />
      <button type="submit">Save</button>
      <div id="profile-status" />
    </HTMXForm>
  );
}
```

### Listen for global HTMX events

Use `useHtmxEvent` for application-level behavior such as analytics, notifications, or request logging.

```tsx
import { useHtmxEvent } from 'reacthtmx';

export function HtmxLogger() {
  useHtmxEvent('htmx:responseError', (event) => {
    console.error('HTMX response failed', event.detail);
  });

  return null;
}
```

### Make an imperative request

Use `useHtmx` when a request is not naturally tied to an `hx-*` attribute.

```tsx
import { useHtmx } from 'reacthtmx';

export function RefreshPreview() {
  const { ajax } = useHtmx();

  return (
    <button
      type="button"
      onClick={() => ajax('get', '/preview', { target: '#preview' })}
    >
      Refresh preview
    </button>
  );
}
```

### useHtmx Hook

For imperative control, you can use the `useHtmx` hook.

```tsx
import { useHtmx, useHtmxEvent } from 'reacthtmx';

function ManualTrigger() {
  const { ajax } = useHtmx();

  // Listen for global HTMX events
  useHtmxEvent('htmx:afterRequest', (e) => {
    console.log('Global request finished');
  });

  const handleClick = () => {
    // Trigger an AJAX request manually
    ajax('post', '/api/clicked', { target: '#result' });
  };

  return <button onClick={handleClick}>Trigger Manually</button>;
}
```

## Traditional HTMX vs ReactHTMX

| Feature | Traditional HTMX | ReactHTMX |
| :--- | :--- | :--- |
| **Syntax** | Kebab-case attributes (`hx-post`) | Typed object prop (`htmx={{ post: '...' }}`) |
| **Events** | Native event listeners on DOM | React-style props (`onHtmxAfterRequest`) |
| **Lifecycle** | Manual `htmx.process()` for dynamic content | Automatic integration with React lifecycle |
| **Type Safety** | None (String-based) | Full TypeScript definitions for all attributes |
| **IDE Support** | Requires specific plugins | Native TypeScript IntelliSense |

## Advanced Typing & IntelliSense

ReactHTMX is built with TypeScript from the ground up to give you the best possible developer experience.

### Better IntelliSense for the `htmx` prop

Because the `htmx` prop is typed, your IDE will suggest valid HTMX attributes and validate their values:

```tsx
<HTMXDiv 
  htmx={{ 
    swap: 'outerHTML', // IDE suggests: 'innerHTML', 'outerHTML', etc.
    trigger: 'click',
    // vals: 'not-an-object' // Error: Type 'string' is not assignable to 'Record<string, any>'
  }} 
/>
```

### Custom Components with HTMX

You can wrap any component (even third-party ones) using `createHTMXComponent` or by using the `HTMXProps` type:

```tsx
import { HTMXProps, HtmxConfig } from 'reacthtmx';

interface MyButtonProps {
  label: string;
  variant: 'primary' | 'secondary';
}

// Combine your props with HTMX props
type Props = HTMXProps<MyButtonProps>;

function MyCustomHTMXButton({ label, htmx, ...props }: Props) {
  // Use the HTMX utility to parse the config
  const htmxAttrs = parseHtmxConfig(htmx);

  return (
    <button {...props} {...htmxAttrs}>
      {label}
    </button>
  );
}
```

## Available Components

- `HTMXForm`
- `HTMXButton`
- `HTMXDiv`
- `HTMXAnchor`
- `HTMXInput`
- `HTMXSelect`
- `HTMXTextarea`
- ...and many more.

You can also create your own using `createHTMXComponent('tag')`.

## How it Works

1. **Prop Mapping**: Translates the `htmx` object prop into `hx-*` data attributes.
2. **Lifecycle Integration**: Automatically calls `htmx.process()` on the element when it mounts or when configuration changes.
3. **Event Delegation**: Attaches native DOM event listeners for HTMX custom events and routes them to your React handlers.

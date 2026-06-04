# How To Examples

These examples show common HTMX workflows using React-HTMX components.

## Submit a Form and Swap the Response

Use `HTMXForm` when the server returns HTML that should replace part of the page.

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

## Load Content When a Component Mounts

Use `trigger: 'load'` for server-rendered fragments that should appear as soon as the element is processed.

```tsx
import { HTMXDiv } from 'reacthtmx';

export function AccountSummary() {
  return (
    <HTMXDiv
      htmx={{
        get: '/account/summary',
        trigger: 'load',
        target: '#account-summary',
        swap: 'innerHTML',
      }}
    >
      <div id="account-summary" />
    </HTMXDiv>
  );
}
```

## Build Live Search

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

## Add Request Headers and Values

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

## Confirm Before a Request

Use `confirm` for native HTMX confirmation behavior.

```tsx
import { HTMXButton } from 'reacthtmx';

export function DeleteButton({ id }: { id: string }) {
  return (
    <HTMXButton
      type="button"
      htmx={{
        delete: `/posts/${id}`,
        target: `#post-${id}`,
        swap: 'outerHTML',
        confirm: 'Delete this post?',
      }}
    >
      Delete
    </HTMXButton>
  );
}
```

## Use Out-of-Band Swaps

If your server returns out-of-band fragments, use the same HTMX attributes through the `htmx` prop.

```tsx
import { HTMXButton } from 'reacthtmx';

export function SaveToolbar() {
  return (
    <HTMXButton
      type="button"
      htmx={{
        post: '/draft/save',
        target: '#draft-status',
        swap: 'innerHTML',
        selectOob: '#notification-count',
      }}
    >
      Save draft
    </HTMXButton>
  );
}
```

## React to Element-Level HTMX Events

Use React-style event props when the event belongs to one wrapped element.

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

## Listen for Global HTMX Events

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

## Make an Imperative Request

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

## Create a Wrapped Element

Use `createHTMXComponent` for an intrinsic element that is not exported by default.

```tsx
import { createHTMXComponent } from 'reacthtmx';

const HTMXArticle = createHTMXComponent('article');

export function FeedItem({ id }: { id: string }) {
  return (
    <HTMXArticle
      id={`feed-item-${id}`}
      htmx={{
        get: `/feed/${id}`,
        trigger: 'revealed',
        swap: 'outerHTML',
      }}
    />
  );
}
```

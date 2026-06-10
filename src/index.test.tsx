import { mockHtmx } from './setupTests';
import { expect, test, describe, mock } from 'bun:test';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { parseHtmxConfig, parseHtmxProps, getHtmxEventName } from './utils';

const {
  HTMX,
  HTMXDiv,
  HTMXForm,
  HtmxBoundary,
  useHtmx,
  useHtmxEvent,
  useHtmxRequestState,
} = await import('./index');

describe('HTMX Hooks', () => {
  test('useHtmx provides ajax and process methods', () => {
    const { ajax, process } = useHtmx();
    expect(ajax).toBeDefined();
    expect(process).toBeDefined();
  });

  test('useHtmxEvent is exported as a top-level hook', () => {
    expect(useHtmxEvent).toBeDefined();
  });
});

describe('HTMX Components', () => {
  test('parseHtmxConfig converts camelCase to kebab-case hx- attributes', () => {
    const config = {
      get: '/api/data',
      target: '#result',
      pushUrl: true,
      vals: { id: 1 },
      headers: { 'X-Test': 'Value' },
    };
    const attrs = parseHtmxConfig(config);

    expect(attrs['hx-get']).toBe('/api/data');
    expect(attrs['hx-target']).toBe('#result');
    expect(attrs['hx-push-url']).toBe('true');
    expect(attrs['hx-vals']).toBe('{"id":1}');
    expect(attrs['hx-headers']).toBe('{"X-Test":"Value"}');
  });

  test('parseHtmxProps converts hx shorthand props to hx attributes', () => {
    const attrs = parseHtmxProps({
      hxPost: '/api/save',
      hxTarget: '#result',
      hxSwap: 'outerHTML',
      hxVals: { id: 1 },
    });

    expect(attrs['hx-post']).toBe('/api/save');
    expect(attrs['hx-target']).toBe('#result');
    expect(attrs['hx-swap']).toBe('outerHTML');
    expect(attrs['hx-vals']).toBe('{"id":1}');
  });

  test('getHtmxEventName maps React props to HTMX events', () => {
    expect(getHtmxEventName('onHtmxAfterRequest')).toBe('htmx:afterRequest');
    expect(getHtmxEventName('onHtmxBeforeSend')).toBe('htmx:beforeSend');
    expect(getHtmxEventName('onClick')).toBe(null);
  });
});

describe('HTMX Components', () => {
  test('HTMXForm is a valid component', () => {
    expect(HTMXForm).toBeDefined();
  });

  test('maps htmx config to hx attributes and filters htmx event props', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HTMXDiv
          id="panel"
          htmx={{ get: '/api/panel', target: '#panel' }}
          onHtmxAfterRequest={() => {}}
        />,
      );
    });

    const panel = container.firstElementChild;
    expect(panel?.getAttribute('hx-get')).toBe('/api/panel');
    expect(panel?.getAttribute('hx-target')).toBe('#panel');
    expect(panel?.hasAttribute('onHtmxAfterRequest')).toBe(false);
    expect(mockHtmx.process).toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
  });

  test('maps hx shorthand props and filters them from React DOM props', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HTMXDiv
          id="panel"
          hxPost="/api/save"
          hxTarget="#panel"
          hxVals={{ source: 'test' }}
        />,
      );
    });

    const panel = container.firstElementChild;
    expect(panel?.getAttribute('hx-post')).toBe('/api/save');
    expect(panel?.getAttribute('hx-target')).toBe('#panel');
    expect(panel?.getAttribute('hx-vals')).toBe('{"source":"test"}');
    expect(panel?.hasAttribute('hxPost')).toBe(false);
    expect(panel?.hasAttribute('hxTarget')).toBe(false);

    await act(async () => {
      root.unmount();
    });
  });

  test('hx shorthand props override grouped htmx config', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HTMXDiv
          htmx={{ post: '/api/from-config', target: '#from-config' }}
          hxPost="/api/from-prop"
        />,
      );
    });

    const panel = container.firstElementChild;
    expect(panel?.getAttribute('hx-post')).toBe('/api/from-prop');
    expect(panel?.getAttribute('hx-target')).toBe('#from-config');

    await act(async () => {
      root.unmount();
    });
  });

  test('HTMX polymorphic component renders the as element with hx attributes', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HTMX as="article" id="story" hxGet="/story" hxTrigger="revealed" />,
      );
    });

    const article = container.firstElementChild;
    expect(article?.tagName.toLowerCase()).toBe('article');
    expect(article?.getAttribute('hx-get')).toBe('/story');
    expect(article?.getAttribute('hx-trigger')).toBe('revealed');

    await act(async () => {
      root.unmount();
    });
  });

  test('dispatches HTMX event props without passing them to React', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onAfterRequest = mock(() => {});

    await act(async () => {
      root.render(<HTMXDiv onHtmxAfterRequest={onAfterRequest} />);
    });

    container.firstElementChild?.dispatchEvent(
      new CustomEvent('htmx:afterRequest'),
    );
    expect(onAfterRequest).toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
  });
});

describe('HtmxBoundary', () => {
  test('renders initialHTML, maps hx attributes, and processes with HTMX', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HtmxBoundary
          id="panel"
          hxGet="/panel"
          initialHTML="<p>Server content</p>"
        />,
      );
    });

    const panel = container.firstElementChild as HTMLElement;
    expect(panel.getAttribute('hx-get')).toBe('/panel');
    expect(panel.innerHTML).toBe('<p>Server content</p>');
    expect(mockHtmx.process).toHaveBeenCalledWith(panel);

    await act(async () => {
      root.unmount();
    });
  });

  test('preserves HTMX-swapped content across parent re-renders', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    let rerender: () => void = () => {};

    function Parent() {
      const [count, setCount] = React.useState(0);
      rerender = () => setCount((c) => c + 1);
      return (
        <div>
          <span id="count">{count}</span>
          <HtmxBoundary id="panel" initialHTML="<p>Initial</p>" />
        </div>
      );
    }

    await act(async () => {
      root.render(<Parent />);
    });

    const wrapper = container.firstElementChild as HTMLElement;
    const counter = wrapper.children[0] as HTMLElement;
    const panel = wrapper.children[1] as HTMLElement;
    // Simulate an HTMX swap mutating the DOM behind React's back.
    panel.innerHTML = '<p>Swapped by HTMX</p>';

    await act(async () => {
      rerender();
    });

    expect(counter.textContent).toBe('1');
    expect(panel.innerHTML).toBe('<p>Swapped by HTMX</p>');

    await act(async () => {
      root.unmount();
    });
  });
});

describe('useHtmxRequestState', () => {
  test('tracks loading and error through the request lifecycle', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const states: Array<{ loading: boolean; error: unknown }> = [];

    function Form() {
      const { ref, loading, error } = useHtmxRequestState<HTMLFormElement>();
      states.push({ loading, error });
      return <HTMXForm ref={ref} id="save-form" hxPost="/save" />;
    }

    await act(async () => {
      root.render(<Form />);
    });

    const form = container.firstElementChild as HTMLElement;

    await act(async () => {
      form.dispatchEvent(new CustomEvent('htmx:beforeRequest'));
    });
    expect(states[states.length - 1]).toEqual({ loading: true, error: null });

    await act(async () => {
      form.dispatchEvent(
        new CustomEvent('htmx:afterRequest', {
          detail: { failed: false, successful: true },
        }),
      );
    });
    expect(states[states.length - 1]).toEqual({ loading: false, error: null });

    await act(async () => {
      form.dispatchEvent(new CustomEvent('htmx:beforeRequest'));
      form.dispatchEvent(
        new CustomEvent('htmx:afterRequest', {
          detail: {
            failed: true,
            xhr: { status: 500, statusText: 'Server Error' },
          },
        }),
      );
    });
    const last = states[states.length - 1] as {
      loading: boolean;
      error: { status?: number; message: string } | null;
    };
    expect(last.loading).toBe(false);
    expect(last.error?.status).toBe(500);
    expect(last.error?.message).toBe('Server Error');

    await act(async () => {
      root.unmount();
    });
  });
});

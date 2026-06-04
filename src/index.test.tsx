import { mockHtmx } from './setupTests';
import { expect, test, describe, mock } from 'bun:test';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { parseHtmxConfig, parseHtmxProps, getHtmxEventName } from './utils';

const { HTMXDiv, HTMXForm, useHtmx, useHtmxEvent } = await import('./index');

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

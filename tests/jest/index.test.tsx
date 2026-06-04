import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import htmx from 'htmx.org';
import { HTMXDiv, HTMXForm, useHtmx, useHtmxEvent } from '../../src';
import {
  getHtmxEventName,
  parseHtmxConfig,
  parseHtmxProps,
} from '../../src/utils';

jest.mock('htmx.org', () => ({
  __esModule: true,
  default: {
    ajax: jest.fn((method: string, url: string, context?: unknown) =>
      Promise.resolve({ method, url, context }),
    ),
    off: jest.fn(),
    on: jest.fn(),
    process: jest.fn(),
  },
}));

const mockHtmx = htmx as unknown as jest.Mocked<{
  ajax: (method: string, url: string, context?: unknown) => Promise<unknown>;
  off: () => void;
  on: () => void;
  process: (target: string | HTMLElement) => void;
}>;

describe('React-HTMX Jest coverage', () => {
  beforeEach(() => {
    mockHtmx.ajax.mockClear();
    mockHtmx.off.mockClear();
    mockHtmx.on.mockClear();
    mockHtmx.process.mockClear();
    document.body.innerHTML = '';
  });

  test('useHtmx exposes imperative helpers', () => {
    const { ajax, process, htmx } = useHtmx();

    process(document.body);
    ajax('post', '/save', { target: '#result' });

    expect(htmx).toBe(mockHtmx);
    expect(mockHtmx.process).toHaveBeenCalledWith(document.body);
    expect(mockHtmx.ajax).toHaveBeenCalledWith('post', '/save', {
      target: '#result',
    });
  });

  test('maps grouped config and shorthand props to hx attributes', () => {
    expect(
      parseHtmxConfig({
        get: '/items',
        pushUrl: true,
        vals: { page: 1 },
      }),
    ).toEqual({
      'hx-get': '/items',
      'hx-push-url': 'true',
      'hx-vals': '{"page":1}',
    });

    expect(
      parseHtmxProps({
        hxPost: '/save',
        hxTarget: '#result',
        hxSwap: 'outerHTML',
      }),
    ).toEqual({
      'hx-post': '/save',
      'hx-target': '#result',
      'hx-swap': 'outerHTML',
    });
  });

  test('maps React-style HTMX event names', () => {
    expect(getHtmxEventName('onHtmxAfterRequest')).toBe('htmx:afterRequest');
    expect(getHtmxEventName('onClick')).toBe(null);
  });

  test('renders HTMX attributes and filters wrapper-only props', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HTMXDiv
          id="panel"
          htmx={{ post: '/from-config', target: '#panel' }}
          hxPost="/from-prop"
          hxVals={{ source: 'jest' }}
          onHtmxAfterRequest={() => {}}
        />,
      );
    });

    const panel = container.firstElementChild;
    expect(panel?.getAttribute('hx-post')).toBe('/from-prop');
    expect(panel?.getAttribute('hx-target')).toBe('#panel');
    expect(panel?.getAttribute('hx-vals')).toBe('{"source":"jest"}');
    expect(panel?.hasAttribute('hxPost')).toBe(false);
    expect(panel?.hasAttribute('onHtmxAfterRequest')).toBe(false);
    expect(mockHtmx.process).toHaveBeenCalledWith(panel);

    await act(async () => {
      root.unmount();
    });
  });

  test('dispatches element-level HTMX events', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onAfterRequest = jest.fn();

    await act(async () => {
      root.render(
        <HTMXForm hxPost="/save" onHtmxAfterRequest={onAfterRequest} />,
      );
    });

    container.firstElementChild?.dispatchEvent(
      new CustomEvent('htmx:afterRequest'),
    );
    expect(onAfterRequest).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  test('useHtmxEvent attaches and removes a global listener', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const handler = jest.fn();

    function Listener() {
      useHtmxEvent('htmx:afterRequest', handler);
      return null;
    }

    await act(async () => {
      root.render(<Listener />);
    });

    document.body.dispatchEvent(new CustomEvent('htmx:afterRequest'));
    expect(handler).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });

    document.body.dispatchEvent(new CustomEvent('htmx:afterRequest'));
    expect(handler).toHaveBeenCalledTimes(1);
  });
});

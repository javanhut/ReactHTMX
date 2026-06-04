import { mock } from 'bun:test';
import { Window } from 'happy-dom';

const window = new Window();

Object.assign(globalThis, {
  window,
  document: window.document,
  HTMLElement: window.HTMLElement,
  CustomEvent: window.CustomEvent,
  Event: window.Event,
  location: window.location,
  IS_REACT_ACT_ENVIRONMENT: true,
});

export const mockHtmx = {
  process: mock(() => {}),
  on: mock(() => {}),
  off: mock(() => {}),
  ajax: mock((method: string, url: string, context: any) =>
    Promise.resolve({ method, url, context }),
  ),
};

mock.module('htmx.org', () => {
  return {
    default: mockHtmx,
  };
});

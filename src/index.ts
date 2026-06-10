import { createHTMXComponent } from './factory';

export * from './types';
export * from './factory';
export * from './utils';
export * from './hooks';
export * from './boundary';
export * from './loader';

// Common HTMX-enabled components
export const HTMXForm = createHTMXComponent('form');
export const HTMXButton = createHTMXComponent('button');
export const HTMXDiv = createHTMXComponent('div');
export const HTMXAnchor = createHTMXComponent('a');
export const HTMXInput = createHTMXComponent('input');
export const HTMXSelect = createHTMXComponent('select');
export const HTMXTextarea = createHTMXComponent('textarea');
export const HTMXSection = createHTMXComponent('section');
export const HTMXMain = createHTMXComponent('main');
export const HTMXHeader = createHTMXComponent('header');
export const HTMXFooter = createHTMXComponent('footer');
export const HTMXNav = createHTMXComponent('nav');
export const HTMXSpan = createHTMXComponent('span');
export const HTMXUl = createHTMXComponent('ul');
export const HTMXOl = createHTMXComponent('ol');
export const HTMXLi = createHTMXComponent('li');

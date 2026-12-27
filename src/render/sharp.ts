/** Drawings are made with this many times the pixels of their own units; phones, short of memory, keep to one. */
export const SHARP = /Android|iPhone|Mobile/.test(navigator.userAgent) ? 1 : 2;

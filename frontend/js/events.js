// Tiny event bus so modules stay decoupled.
const handlers = {};

export const on = (name, fn) => (handlers[name] ||= []).push(fn);
export const emit = (name, data) => (handlers[name] || []).forEach(fn => fn(data));

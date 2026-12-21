import '@testing-library/jest-dom/vitest';

// The test browser (jsdom) may not support <dialog> methods, so we add simple ones.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false;
};

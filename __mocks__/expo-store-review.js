/* global jest */
// Store-review stub for Jest (T-399): the native in-app review module does not exist in tests.
// lib/storeReview.test.ts checks the calls.
module.exports = {
  isAvailableAsync: jest.fn(async () => true),
  requestReview: jest.fn(async () => undefined),
};

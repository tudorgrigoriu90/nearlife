/* global jest */
// In-app updates stub for Jest (T-401): Play's update service does not exist in tests.
// lib/appUpdate.test.ts checks the calls.
module.exports = {
  checkForUpdate: jest.fn(async () => ({ updateAvailable: false })),
  startUpdate: jest.fn(async () => true),
};

import * as InAppUpdates from 'expo-in-app-updates';
import { Platform } from 'react-native';
import { checkPlayUpdate, shouldShowUpdate, startPlayUpdate } from './appUpdate';

const check = InAppUpdates.checkForUpdate as jest.Mock;
const start = InAppUpdates.startUpdate as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  jest.replaceProperty(Platform, 'OS', 'android');
});

describe('checkPlayUpdate', () => {
  it("reports Play's newer version", async () => {
    check.mockResolvedValue({ updateAvailable: true, storeVersion: '42' });
    expect(await checkPlayUpdate()).toEqual({ available: true, version: '42' });
  });

  it('reports nothing new when Play has nothing', async () => {
    check.mockResolvedValue({ updateAvailable: false });
    expect(await checkPlayUpdate()).toEqual({ available: false, version: null });
  });

  it('treats a failed check as nothing new', async () => {
    check.mockRejectedValue(new Error('not installed from Play'));
    expect(await checkPlayUpdate()).toEqual({ available: false, version: null });
  });

  it('asks only on Android, where Nearby is published', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    expect(await checkPlayUpdate()).toEqual({ available: false, version: null });
    expect(check).not.toHaveBeenCalled();
  });
});

describe('startPlayUpdate', () => {
  it("starts Play's full-screen update, which installs and restarts only when the user agrees", async () => {
    start.mockResolvedValue(true);
    expect(await startPlayUpdate()).toBe(true);
    expect(start).toHaveBeenCalledWith(true);
  });

  it('says so when Play could not start it', async () => {
    start.mockRejectedValue(new Error('no activity'));
    expect(await startPlayUpdate()).toBe(false);
  });
});

describe('shouldShowUpdate', () => {
  it('shows a new version until the user waves that version away', () => {
    expect(shouldShowUpdate({ available: true, version: '42' }, null)).toBe(true);
    expect(shouldShowUpdate({ available: true, version: '42' }, '42')).toBe(false);
    expect(shouldShowUpdate({ available: true, version: '43' }, '42')).toBe(true);
    expect(shouldShowUpdate({ available: false, version: null }, null)).toBe(false);
  });
});

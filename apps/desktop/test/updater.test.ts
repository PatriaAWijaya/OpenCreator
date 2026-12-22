import { EventEmitter } from 'node:events';
import { autoUpdater as nativeUpdater } from 'electron';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { startUpdater } from '../src/main/updater.js';
import type { DesktopLogger } from '../src/main/logger.js';

vi.mock('electron', async () => {
  const { EventEmitter } = await import('node:events');
  return {
    app: { isPackaged: false },
    dialog: {},
    autoUpdater: new EventEmitter()
  };
});

// BINDER Media Studio: upstream auto update is disabled by build policy.
// The packaged updater must stay idle and never touch the update channel.
describe('Desktop updater (BINDER Media Studio)', () => {
  beforeEach(() => {
    nativeUpdater.removeAllListeners();
  });

  it('stays idle when packaged and never checks for updates', async () => {
    const updater = new FakeUpdater();
    const controller = startUpdater({
      logger: fakeLogger(),
      isPackaged: true,
      updater,
      platform: 'darwin',
      arch: 'x64'
    });

    expect(controller.getState()).toBe('idle');
    await expect(controller.checkNow()).resolves.toBeUndefined();
    expect(controller.getState()).toBe('idle');
    expect(updater.checkForUpdates).not.toHaveBeenCalled();
    expect(updater.downloadUpdate).not.toHaveBeenCalled();
    expect(updater.quitAndInstall).not.toHaveBeenCalled();
    expect(updater.channel).toBeNull();
    expect(updater.eventNames()).toEqual([]);
    expect(nativeUpdater.eventNames()).toEqual([]);
    controller.dispose();
  });

  it('ignores update events from a packaged build', async () => {
    const updater = new FakeUpdater();
    const showMessageBox = vi.fn(async () => ({ response: 0, checkboxChecked: false }));
    const controller = startUpdater({
      logger: fakeLogger(),
      isPackaged: true,
      updater,
      showMessageBox
    });

    updater.emit('update-available', { version: '1.2.3' });
    updater.emit('update-downloaded', { version: '1.2.3' });
    // The disabled controller registers no listeners by design, and a bare
    // EventEmitter throws on an unhandled 'error' emit, so the test owns
    // the sink for this synthetic event.
    updater.on('error', () => {});
    updater.emit('error', new Error('network unavailable'));
    await Promise.resolve();

    expect(controller.getState()).toBe('idle');
    expect(showMessageBox).not.toHaveBeenCalled();
    expect(updater.downloadUpdate).not.toHaveBeenCalled();
    expect(updater.quitAndInstall).not.toHaveBeenCalled();
    controller.dispose();
    expect(controller.getState()).toBe('idle');
  });
});

class FakeUpdater extends EventEmitter {
  autoDownload = true;
  autoInstallOnAppQuit = true;
  allowDowngrade = true;
  channel: string | null = null;
  checkForUpdates = vi.fn(async () => undefined);
  downloadUpdate = vi.fn(async () => undefined);
  quitAndInstall = vi.fn();
}

function fakeLogger(): DesktopLogger {
  return {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    warnRateLimited: vi.fn(),
    flush: vi.fn(async () => undefined)
  };
}

import { describe, expect, it, vi } from 'vitest';
import { installVideoFrameCallbackFallback } from './video-frame-callback.js';

describe('installVideoFrameCallbackFallback', () => {
  it('does nothing when the native API exists', () => {
    const target = {
      requestVideoFrameCallback: () => 1
    } as unknown as HTMLVideoElement;
    expect(installVideoFrameCallbackFallback(target)).toBe(false);
  });

  it('fires with media metadata and honors cancellation', () => {
    const frames: Array<(now: number) => void> = [];
    vi.stubGlobal('requestAnimationFrame', (callback: (now: number) => void) => {
      frames.push(callback);
      return frames.length;
    });
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    const video = {
      currentTime: 1.5,
      paused: false,
      videoWidth: 640,
      videoHeight: 360
    } as unknown as HTMLVideoElement & {
      requestVideoFrameCallback: (
        callback: (now: number, metadata: VideoFrameCallbackMetadata) => void
      ) => number;
      cancelVideoFrameCallback: (handle: number) => void;
    };
    expect(installVideoFrameCallbackFallback(video)).toBe(true);

    const seen: VideoFrameCallbackMetadata[] = [];
    video.requestVideoFrameCallback((_now, metadata) => seen.push(metadata));
    (video as { currentTime: number }).currentTime = 1.6;
    frames.shift()?.(100);
    expect(seen).toHaveLength(1);
    expect(seen[0]?.mediaTime).toBe(1.6);
    expect(seen[0]?.width).toBe(640);

    const canceled: VideoFrameCallbackMetadata[] = [];
    const handle = video.requestVideoFrameCallback((_now, metadata) =>
      canceled.push(metadata)
    );
    video.cancelVideoFrameCallback(handle);
    (video as { currentTime: number }).currentTime = 1.7;
    frames.shift()?.(116);
    expect(canceled).toHaveLength(0);
    vi.unstubAllGlobals();
  });
});

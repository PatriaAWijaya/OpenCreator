// BINDER Media Studio: independent requestVideoFrameCallback fallback,
// written from the W3C VideoFrameCallbackMetadata shape. It replaces the
// GPL-3.0 rvfc-polyfill that jassub used to pull in; the jassub patch in
// patches/jassub@2.5.23.patch removes that import. Chromium and Electron
// ship the native API, so this only activates where it is missing.

type VideoFrameCallback = (
  now: number,
  metadata: VideoFrameCallbackMetadata
) => void;

type VideoElementWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: VideoFrameCallback) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

let nextHandle = 1;
const pending = new Map<number, number>();

export function installVideoFrameCallbackFallback(
  target: VideoElementWithFrameCallback | undefined =
    typeof HTMLVideoElement === 'undefined'
      ? undefined
      : (HTMLVideoElement.prototype as VideoElementWithFrameCallback)
): boolean {
  if (!target || typeof target.requestVideoFrameCallback === 'function') {
    return false;
  }
  target.requestVideoFrameCallback = function requestVideoFrameCallback(
    this: HTMLVideoElement,
    callback: VideoFrameCallback
  ): number {
    const handle = nextHandle++;
    const video = this;
    let lastTime = video.currentTime;
    const tick = (now: number) => {
      if (!pending.has(handle)) return;
      const mediaTime = video.currentTime;
      if (mediaTime !== lastTime || video.paused) {
        pending.delete(handle);
        callback(now, {
          presentationTime: now,
          expectedDisplayTime: now,
          width: video.videoWidth,
          height: video.videoHeight,
          mediaTime,
          presentedFrames: 0,
          processingDuration: 0
        } as VideoFrameCallbackMetadata);
        return;
      }
      pending.set(handle, requestAnimationFrame(tick));
    };
    pending.set(handle, requestAnimationFrame(tick));
    return handle;
  };
  target.cancelVideoFrameCallback = (handle: number) => {
    const frame = pending.get(handle);
    if (frame !== undefined) cancelAnimationFrame(frame);
    pending.delete(handle);
  };
  return true;
}

import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import { appLanguageOptions } from '../i18n/language.js';
import { loadLanguageCatalog } from '../i18n/translated-copy.js';
import { beforeEach } from 'vitest';

window.localStorage.setItem('opencreator.preferences.language', 'zh-CN');

// Component tests exercise initialized copy; cold loading is covered separately.
await Promise.all(appLanguageOptions.map(({ value }) => loadLanguageCatalog(value)));

Object.defineProperty(window.navigator, 'language', {
  configurable: true,
  value: 'zh-CN'
});
Object.defineProperty(window.navigator, 'languages', {
  configurable: true,
  value: ['zh-CN']
});

// Most existing component fixtures explicitly exercise Chinese copy.
beforeEach(() => { window.localStorage.setItem('opencreator.preferences.language', 'zh-CN'); });

Object.defineProperty(window, 'confirm', {
  configurable: true,
  writable: true,
  value: () => true
});

type RectLike = {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
  toJSON(): Record<string, number>;
};

function createRect(): RectLike {
  return {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    toJSON() {
      return {
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      };
    }
  };
}

function createRectList(rects: RectLike[] = []) {
  return {
    length: rects.length,
    item(index: number) {
      return rects[index] ?? null;
    },
    [Symbol.iterator]: function* iterator() {
      yield* rects;
    }
  };
}

const rangePrototype = document.createRange().constructor.prototype as Range;

if (typeof rangePrototype.getBoundingClientRect !== 'function') {
  Object.defineProperty(rangePrototype, 'getBoundingClientRect', {
    configurable: true,
    value() {
      return createRect();
    }
  });
}

if (typeof rangePrototype.getClientRects !== 'function') {
  Object.defineProperty(rangePrototype, 'getClientRects', {
    configurable: true,
    value() {
      return createRectList();
    }
  });
}

// jsdom 29 Blob lacks stream(), which Node's undici Response constructor
// calls for Blob bodies; real browsers implement it. Remove when jsdom does.
if (typeof Blob.prototype.stream !== 'function') {
  Object.defineProperty(Blob.prototype, 'stream', {
    configurable: true,
    writable: true,
    value(this: Blob): ReadableStream<Uint8Array> {
      return new ReadableStream<Uint8Array>({
        start: async controller => {
          controller.enqueue(new Uint8Array(await this.arrayBuffer()));
          controller.close();
        }
      });
    }
  });
}

// Node's undici Response does not recognize jsdom Blob bodies (it throws
// "object.stream is not a function" on Node 22 and stringifies the Blob on
// Node 24). Convert Blob bodies to their stream so mocks behave like a
// browser fetch Response. Remove when jsdom/undici interop is fixed.
const NativeResponse = globalThis.Response;
class BlobAwareResponse extends NativeResponse {
  constructor(body?: BodyInit | null, init?: ResponseInit) {
    if (body instanceof Blob) {
      const headers = new Headers(init?.headers);
      if (body.type && !headers.has('content-type')) headers.set('content-type', body.type);
      super(body.stream() as BodyInit, { ...init, headers });
    } else {
      super(body, init);
    }
  }
}
globalThis.Response = BlobAwareResponse;

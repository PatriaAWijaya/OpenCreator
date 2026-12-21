import { describe, expect, it } from 'vitest';
import {
  BINDER_OFFICIAL_SERVICE_ENABLED,
  assertBinderOfficialUrlAllowed,
  isBinderBlockedOfficialUrl
} from '../../src/binder-media-studio.js';

describe('BINDER Media Studio official service policy', () => {
  it('keeps the official service disabled', () => {
    expect(BINDER_OFFICIAL_SERVICE_ENABLED).toBe(false);
  });
  it('blocks the official host and its subdomains', () => {
    expect(isBinderBlockedOfficialUrl('https://open-creator.ai/api')).toBe(true);
    expect(isBinderBlockedOfficialUrl('https://www.open-creator.ai/pricing')).toBe(true);
    expect(isBinderBlockedOfficialUrl('https://test.open-creator.ai/device')).toBe(true);
    expect(() => assertBinderOfficialUrlAllowed('https://www.open-creator.ai')).toThrow(/disabled/);
  });
  it('allows user configured provider endpoints', () => {
    expect(isBinderBlockedOfficialUrl('https://api.openai.com/v1')).toBe(false);
    expect(isBinderBlockedOfficialUrl('http://127.0.0.1:11434')).toBe(false);
    expect(() => assertBinderOfficialUrlAllowed('https://openrouter.ai/api/v1')).not.toThrow();
  });
});

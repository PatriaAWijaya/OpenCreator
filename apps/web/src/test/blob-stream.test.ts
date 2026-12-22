import { describe, expect, it } from 'vitest';

describe('test Blob environment', () => {
  it('round-trips a Blob body through Response', async () => {
    await expect(new Response(new Blob(['x'])).text()).resolves.toBe('x');
  });
});

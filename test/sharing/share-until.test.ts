import { expect, test } from 'vitest';
import type { ActiveShare } from '../../src/sharing/network-share.ts';
import { shareUntil } from '../../src/sharing/share-until.ts';

function createShare(): ActiveShare & { readonly isStopped: () => boolean } {
  const { promise: ended, resolve } = Promise.withResolvers<undefined>();
  let stopped = false;
  const stop = (): Promise<void> => {
    stopped = true;
    resolve(undefined);
    return ended;
  };
  return { url: 'https://mac.example.ts.net', ended, stop, isStopped: () => stopped };
}

test('keeps sharing until a stop is requested', async () => {
  const share = createShare();
  const { promise: stopRequested, resolve: requestStop } = Promise.withResolvers<undefined>();
  const finished = shareUntil(stopRequested, share);
  await new Promise(setImmediate);
  expect(share.isStopped()).toBe(false);

  requestStop(undefined);
  await finished;
  expect(share.isStopped()).toBe(true);
});

test('rejects when sharing ends by itself', async () => {
  const share = { ...createShare(), ended: Promise.resolve() };
  const never = new Promise<void>(() => undefined);
  await expect(shareUntil(never, share)).rejects.toThrow(/Sharing stopped unexpectedly/);
});

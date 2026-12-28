import { SetupProblem } from '../setup-problem.ts';
import type { ActiveShare } from './network-share.ts';

const ENDED_EARLY = 'Sharing stopped unexpectedly, so the server has stopped too. Try again.';

/** Rejects if sharing ends before `stopRequested` resolves. */
export async function shareUntil(stopRequested: Promise<void>, share: ActiveShare): Promise<void> {
  const endedEarly = share.ended.then(() => {
    throw new SetupProblem(ENDED_EARLY);
  });
  await Promise.race([stopRequested, endedEarly]);
  // Stopping makes `endedEarly` reject too, which is expected from here on.
  await Promise.allSettled([share.stop(), endedEarly]);
}

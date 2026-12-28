import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onTestFinished } from 'vitest';

export function createTemporaryFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'scaredy-cat-'));
  onTestFinished(() => {
    rmSync(folder, { recursive: true });
  });
  return folder;
}

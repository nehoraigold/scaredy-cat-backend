import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SetupProblem } from '../../setup-problem.ts';

const KEPT_BACKUPS = 10;
const BACKUP_NAME = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}Z-([0-9a-f]+)\.sqlite$/;

export class BackupFolder {
  readonly #path: string;

  constructor(path: string) {
    this.#path = path;
  }

  /** Skips a file with the same fingerprint as the newest backup. */
  add(file: string, fingerprint: string, now: Date): void {
    this.#create();
    // The name holds the fingerprint, because iCloud may have removed the content from this Mac.
    const newest = this.#names().at(-1);
    if (newest?.match(BACKUP_NAME)?.[1] === fingerprint) return;
    this.#copy(file, `${timestamp(now)}-${fingerprint}.sqlite`);
    this.#removeOld();
  }

  #create(): void {
    // Creating the parent too would hide that iCloud Drive is off.
    if (!existsSync(dirname(this.#path))) {
      throw new SetupProblem(
        `Can't back up the database, because ${dirname(this.#path)} doesn't exist.\n` +
          'Turn on iCloud Drive, or set BACKUP_FOLDER to a different folder.',
      );
    }
    mkdirSync(this.#path, { recursive: true });
  }

  #copy(file: string, name: string): void {
    // Renamed last, so an interrupted copy never looks like a finished backup.
    const partial = join(this.#path, `${name}.partial`);
    copyFileSync(file, partial);
    renameSync(partial, join(this.#path, name));
  }

  #removeOld(): void {
    for (const name of this.#names().slice(0, -KEPT_BACKUPS)) rmSync(join(this.#path, name));
  }

  #names(): readonly string[] {
    return readdirSync(this.#path)
      .filter((name) => BACKUP_NAME.test(name))
      .sort();
  }
}

function timestamp(date: Date): string {
  return date
    .toISOString()
    .replace(/\.\d+Z$/, 'Z')
    .replaceAll(':', '-');
}

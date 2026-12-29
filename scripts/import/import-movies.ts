import { readMovieFile } from './json/read-movie-file.ts';
import { type ImportPlan, planImport } from './plan/plan-import.ts';
import type { MovieStore } from './movie-store.ts';
import { SetupProblem } from '../../src/setup-problem.ts';

/** Changes nothing if there's a problem in the file. */
export async function importMovies(path: string, store: MovieStore): Promise<ImportPlan> {
  const { source, movies, problems } = readMovieFile(path);
  stopIfAny(problems);
  const plan = planImport(movies, await store.readAll());
  stopIfAny(plan.problems);
  await store.save(source, [...plan.added, ...plan.updated]);
  return plan;
}

function stopIfAny(problems: readonly string[]): void {
  if (problems.length === 0) return;
  throw new SetupProblem(
    `Nothing was imported. Problems found: ${String(problems.length)}\n` +
      problems.map((problem) => `- ${problem}`).join('\n'),
  );
}

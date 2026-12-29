import type { ImportPlan } from './plan/plan-import.ts';

export function summarizeImport(plan: ImportPlan): string {
  const { warnings, kept, added, updated, unchanged } = plan;
  return [
    ...section('Check these. They were imported as they are:', warnings),
    ...section(
      'Not in the file, so left as they were:',
      kept.map(({ id, title }) => `${title} (${id})`),
    ),
    `Movies added: ${String(added.length)}, updated: ${String(updated.length)}, ` +
      `skipped because nothing changed: ${String(unchanged.length)}`,
  ].join('\n');
}

function section(heading: string, items: readonly string[]): readonly string[] {
  return items.length === 0 ? [] : [heading, ...items.map((item) => `- ${item}`), ''];
}

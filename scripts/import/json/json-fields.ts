const NAME_FIELDS = ['title', 'time'];

/**
 * Reads the fields of a JSON object. A wrong value is added to `problems` and replaced by an empty
 * one, so that one run lists every problem. Don't use the results if there are any.
 */
export class JsonFields {
  readonly #fields: Readonly<Record<string, unknown>>;
  readonly #place: string;
  readonly #problems: string[];

  constructor(value: unknown, place: string, problems: string[]) {
    this.#place = place;
    this.#problems = problems;
    this.#fields = isObject(value) ? value : {};
    if (!isObject(value)) this.report('must be an object');
  }

  report(problem: string): void {
    this.#problems.push(`${this.#place}: ${problem}`);
  }

  has(name: string): boolean {
    return this.#fields[name] !== undefined;
  }

  /** Catches misspelled names, which would otherwise be ignored. */
  allowOnly(names: readonly string[]): void {
    const unknown = Object.keys(this.#fields).filter((name) => !names.includes(name));
    for (const name of unknown) this.report(`unknown field "${name}"`);
  }

  text(name: string): string {
    if (!this.has(name)) this.report(`${name} is missing`);
    return this.optionalText(name) ?? '';
  }

  optionalText(name: string): string | null {
    const value = this.#fields[name];
    if (value === undefined) return null;
    if (typeof value === 'string' && value.trim() !== '') return value;
    this.report(`${name} must be text`);
    return null;
  }

  /** `parse` returns undefined if the text is wrong. */
  parsed<T>(name: string, parse: (text: string) => T | undefined, expected: string): T | null {
    const text = this.optionalText(name);
    if (text === null) return null;
    const value = parse(text);
    if (value === undefined) this.report(`${name} must be ${expected}, but it is "${text}"`);
    return value ?? null;
  }

  object(name: string): JsonFields {
    return new JsonFields(this.#fields[name], `${this.#place} > ${name}`, this.#problems);
  }

  list(name: string): readonly JsonFields[] {
    const value: unknown = this.#fields[name];
    if (Array.isArray(value)) {
      return value.map((item: unknown, index) => {
        const place = `${this.#place} > ${nameOf(item) ?? `${name} ${String(index + 1)}`}`;
        return new JsonFields(item, place, this.#problems);
      });
    }
    this.report(`${name} must be a list`);
    return [];
  }
}

function nameOf(item: unknown): string | undefined {
  if (!isObject(item)) return undefined;
  return NAME_FIELDS.map((field) => item[field]).find((value) => typeof value === 'string');
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export interface Endpoint {
  readonly path: string;
  get(): Promise<Response>;
}

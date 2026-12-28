/** Something clients can read with `GET`. */
export interface Endpoint {
  readonly path: string;
  get(): Promise<Response>;
}

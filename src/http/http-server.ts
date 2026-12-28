export type RequestHandler = (request: Request) => Promise<Response>;

export interface HttpServer {
  /** Port 0 picks a free port. Rejects if the port can't be used. */
  listen(port: number): Promise<RunningServer>;
}

export interface RunningServer {
  readonly port: number;
  /** Stops accepting requests and waits for the ones in progress. */
  close(): Promise<void>;
}

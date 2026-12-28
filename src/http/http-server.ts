export type RequestHandler = (request: Request) => Promise<Response>;

export interface ServerAddress {
  readonly host: string;
  readonly port: number;
}

export interface HttpServer {
  listen(address: ServerAddress): Promise<RunningServer>;
}

export interface RunningServer {
  readonly port: number;
  close(): Promise<void>;
}

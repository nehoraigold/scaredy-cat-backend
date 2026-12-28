interface ApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
}

export const BAD_REQUEST: ApiError = {
  status: 400,
  code: 'bad_request',
  message: 'The request is not valid.',
};

export const NOT_FOUND: ApiError = {
  status: 404,
  code: 'not_found',
  message: 'There is nothing at this address.',
};

export const METHOD_NOT_ALLOWED: ApiError = {
  status: 405,
  code: 'method_not_allowed',
  message: 'This API is read-only.',
};

export const INTERNAL_ERROR: ApiError = {
  status: 500,
  code: 'internal_error',
  message: 'Something went wrong.',
};

/** The error format documented in `docs/API.md`. */
export function errorResponse(error: ApiError, headers: Record<string, string> = {}): Response {
  const { status, code, message } = error;
  return Response.json({ error: { code, message } }, { status, headers });
}

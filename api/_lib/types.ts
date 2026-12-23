/**
 * Minimal request/response interfaces compatible with both
 * Vercel Node.js Serverless Functions and Express req/res objects.
 */
export interface ApiRequest {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, unknown>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(data: unknown): ApiResponse | void;
  setHeader(name: string, value: string | string[]): unknown;
  end?(data?: unknown): unknown;
}

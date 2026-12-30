import {
  JSON_RPC_ERROR_CODES,
  getMcpProtocolVersion,
  handleMcpPayload,
  isAllowedMcpOrigin,
  jsonRpcError,
  validateMcpPostHeaders,
  validateMcpProtocolVersionHeader,
} from './mcp';
import { mcpResponseHeaders } from './mcp-headers';

export const MCP_ALLOWED_METHODS = 'POST, OPTIONS';

function jsonResponse(
  body: unknown,
  status: number,
  origin: string | null,
  extraHeaders?: Record<string, string>,
): Response {
  return Response.json(body, {
    status,
    headers: mcpResponseHeaders(origin, extraHeaders),
  });
}

function forbiddenOrigin(origin: string | null): Response | null {
  if (isAllowedMcpOrigin(origin)) return null;
  return jsonResponse(
    jsonRpcError(null, JSON_RPC_ERROR_CODES.INVALID_REQUEST, 'Origin is not allowed.'),
    403,
    origin,
  );
}

export async function handleMcpHttpRequest(
  method: string,
  headers: Headers,
  rawBody: string | null | (() => Promise<string | null>) = '',
): Promise<Response> {
  const normalizedMethod = method.toUpperCase();
  const origin = headers.get('origin');

  if (normalizedMethod === 'POST') {
    const headerError = validateMcpPostHeaders(headers);
    if (headerError) return jsonResponse(headerError.body, headerError.status, origin);
    const protocolVersion = getMcpProtocolVersion(headers);
    if (protocolVersion === null) {
      throw new Error('validated MCP protocol version was unexpectedly unavailable');
    }
    let body: string | null;
    try {
      body = typeof rawBody === 'function' ? await rawBody() : rawBody;
    } catch {
      return jsonResponse(
        jsonRpcError(null, JSON_RPC_ERROR_CODES.PARSE_ERROR, 'Parse error.'),
        400,
        origin,
      );
    }

    if (body === null) {
      return jsonResponse(
        jsonRpcError(
          null,
          JSON_RPC_ERROR_CODES.INVALID_REQUEST,
          'Request body exceeds 1 MiB.',
        ),
        413,
        origin,
      );
    }

    let message: unknown;
    try {
      message = JSON.parse(body);
    } catch {
      return jsonResponse(
        jsonRpcError(null, JSON_RPC_ERROR_CODES.PARSE_ERROR, 'Parse error.'),
        400,
        origin,
      );
    }

    const result = handleMcpPayload(message, protocolVersion);
    if (result.body === null) {
      return new Response(null, { status: result.status, headers: mcpResponseHeaders(origin) });
    }
    return jsonResponse(result.body, result.status, origin);
  }

  const forbidden = forbiddenOrigin(origin);
  if (forbidden) return forbidden;
  const protocolError = validateMcpProtocolVersionHeader(headers);
  if (protocolError) return jsonResponse(protocolError.body, protocolError.status, origin);

  if (normalizedMethod === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: mcpResponseHeaders(origin, {
        Allow: MCP_ALLOWED_METHODS,
        'Access-Control-Allow-Methods': MCP_ALLOWED_METHODS,
        'Access-Control-Allow-Headers': 'Accept, Content-Type, MCP-Protocol-Version',
      }),
    });
  }

  return jsonResponse(
    jsonRpcError(null, JSON_RPC_ERROR_CODES.METHOD_NOT_FOUND, 'HTTP method not allowed.'),
    405,
    origin,
    { Allow: MCP_ALLOWED_METHODS },
  );
}

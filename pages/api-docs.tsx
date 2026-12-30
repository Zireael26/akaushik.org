import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { Page } from '@/components/Page';
import {
  MCP_ENDPOINT,
  MCP_FALLBACK_PROTOCOL_VERSION,
  MCP_MAX_BATCH_SIZE,
  MCP_PROTOCOL_VERSION,
  MCP_SUPPORTED_PROTOCOL_VERSIONS,
  MCP_TOOLS,
} from '@/lib/mcp';
import { OPENAPI_SPEC } from '@/lib/openapi-spec';
import { EMAIL } from '@/lib/profile';
import { withNonce } from '@/lib/render';

// Served at /api/docs by a rewrite in next.config.ts: files under pages/api/ can only be API routes.

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

export const getServerSideProps = withNonce(() => ({}));

type Schema = {
  $ref?: string;
  type?: string;
  format?: string;
  description?: string;
  oneOf?: ReadonlyArray<object>;
  properties?: Record<string, Schema>;
  required?: readonly string[];
};
type Operation = {
  summary?: string;
  description?: string;
  parameters?: ReadonlyArray<{ name: string; in: string; required?: boolean; description?: string; schema: Schema }>;
  requestBody?: { required?: boolean; content: Record<string, unknown> };
  responses?: Record<string, { description?: string; content?: Record<string, unknown> }>;
};

const PATHS: Record<string, Record<string, Operation>> = OPENAPI_SPEC.paths;
const SCHEMAS: Record<string, Schema> = OPENAPI_SPEC.components.schemas;

const anchor = (text: string) => text.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
const typeOf = (schema: Schema) => schema.$ref?.split('/').at(-1) ?? schema.type ?? 'object';

function Fields({ schema }: { schema: Schema }) {
  const fields = Object.entries(schema.properties ?? {});
  if (fields.length === 0) return <p>No arguments.</p>;
  return (
    <dl>
      {fields.map(([name, field]) => (
        <div key={name} style={{ display: 'contents' }}>
          <dt>
            <code>{name}</code>
          </dt>
          <dd>
            {typeOf(field)}
            {field.format ? `, ${field.format}` : ''}
            {schema.required?.includes(name) ? ', always there' : ''}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function OperationBlock({ method, op }: { method: string; op: Operation }) {
  return (
    <>
      <p>
        <code>{method.toUpperCase()}</code> {op.summary}
      </p>
      {op.description ? <p>{op.description}</p> : null}
      <dl>
        {(op.parameters ?? []).map((parameter) => (
          <div key={parameter.name} style={{ display: 'contents' }}>
            <dt>
              <code>{parameter.name}</code>
            </dt>
            <dd>
              In the {parameter.in}, {typeOf(parameter.schema)}
              {parameter.required ? ', required' : ''}. {parameter.description}
            </dd>
          </div>
        ))}
        {op.requestBody ? (
          <div style={{ display: 'contents' }}>
            <dt>Body</dt>
            <dd>{Object.keys(op.requestBody.content).join(', ')}</dd>
          </div>
        ) : null}
        {Object.entries(op.responses ?? {}).map(([code, response]) => (
          <div key={code} style={{ display: 'contents' }}>
            <dt>{code}</dt>
            <dd>
              {response.description}
              {response.content ? ` (${Object.keys(response.content).join(', ')})` : ''}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function ApiDocs({ nonce }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const { info, openapi } = OPENAPI_SPEC;
  return (
    <Page
      nonce={nonce}
      className="docs"
      meta={{
        title: 'API',
        description: 'How to read akaushik.org from a program: Markdown copies, JSON lists and a small read-only MCP server.',
        path: '/api/docs',
        image: 'home',
      }}
    >
      <h1>API</h1>
      <p className="lede">Everything on this site can also be read by a program. It is read-only and needs no key.</p>
      <dl>
        <dt>Format</dt>
        <dd>
          OpenAPI {openapi}, version {info.version}
        </dd>
        <dt>File</dt>
        <dd>
          <a href="/api/openapi.json">/api/openapi.json</a>
        </dd>
        <dt>Contact</dt>
        <dd>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </dd>
      </dl>
      <nav aria-label="On this page">
        <ul className="toc">
          <li>
            <a href="#mcp-tools">MCP tools</a>
          </li>
          {Object.keys(PATHS).map((path) => (
            <li key={path}>
              <a href={`#${anchor(path)}`}>
                <code>{path}</code>
              </a>
            </li>
          ))}
          <li>
            <a href="#schemas">Schemas</a>
          </li>
        </ul>
      </nav>

      <section id="mcp-tools">
        <h2>MCP tools</h2>
        <p>
          <code>{MCP_ENDPOINT}</code> speaks stateless Streamable HTTP, revision <code>{MCP_PROTOCOL_VERSION}</code>. It
          also accepts <code>{MCP_SUPPORTED_PROTOCOL_VERSIONS.slice(1).join(', ')}</code>. A later request without{' '}
          <code>MCP-Protocol-Version</code> is read as <code>{MCP_FALLBACK_PROTOCOL_VERSION}</code>, the only revision
          that may send batches, of at most {MCP_MAX_BATCH_SIZE} calls.
        </p>
        <p>
          Send <code>Content-Type: application/json</code> and an <code>Accept</code> header with both{' '}
          <code>application/json</code> and <code>text/event-stream</code>. Bodies may be up to 1 MiB. Only POST does
          work: OPTIONS answers 204 and every other method 405. No <code>MCP-Session-Id</code> is ever issued.
        </p>
        <p>
          Errors are <code>-32700</code> parse error, <code>-32600</code> invalid request, <code>-32601</code> method
          not found, <code>-32602</code> invalid params, <code>-32603</code> internal error and <code>-32029</code> rate
          limited (HTTP 429, after 60 requests in 60 seconds from one address).
        </p>
        {MCP_TOOLS.map((tool) => (
          <section key={tool.name}>
            <h3>
              <code>{tool.name}</code>
            </h3>
            <p>{tool.description}</p>
            <h4>You send</h4>
            <Fields schema={tool.inputSchema} />
            <h4>You get</h4>
            <Fields schema={tool.outputSchema} />
          </section>
        ))}
      </section>

      <section>
        <h2>Paths</h2>
        {Object.entries(PATHS).map(([path, methods]) => (
          <section key={path} id={anchor(path)}>
            <h3>
              <code>{path}</code>
            </h3>
            {Object.entries(methods).map(([method, op]) => (
              <OperationBlock key={method} method={method} op={op} />
            ))}
          </section>
        ))}
      </section>

      <section id="schemas">
        <h2>Schemas</h2>
        {Object.entries(SCHEMAS).map(([name, schema]) => (
          <section key={name}>
            <h3>
              <code>{name}</code>
            </h3>
            {schema.properties ? <Fields schema={schema} /> : <p>One of several shapes. See the file above.</p>}
          </section>
        ))}
      </section>
    </Page>
  );
}

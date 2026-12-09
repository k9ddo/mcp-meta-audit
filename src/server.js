import { auditHtmlDocument } from './audit.js';

export const TOOLS = [
  {
    name: 'audit_html',
    description: 'Audit raw HTML string for OpenGraph, Twitter/X, Discord theme-color, and JSON-LD validity.',
    inputSchema: {
      type: 'object',
      properties: { html: { type: 'string', description: 'HTML document string' } },
      required: ['html'],
    },
  },
  {
    name: 'audit_url',
    description: 'Fetch a live or localhost URL and audit its SEO, OpenGraph, Twitter/X, and JSON-LD tags.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string', description: 'HTTP/HTTPS URL to fetch and audit' } },
      required: ['url'],
    },
  },
  {
    name: 'check_robots_sitemap',
    description: 'Check /robots.txt and /sitemap.xml availability for an origin URL.',
    inputSchema: {
      type: 'object',
      properties: { origin: { type: 'string', description: 'Site origin, e.g. https://example.com' } },
      required: ['origin'],
    },
  },
];

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'mcp-meta-audit', version: '1.0.0' },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }

  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments ?? {};
    try {
      let data;
      if (name === 'audit_html') {
        data = auditHtmlDocument(String(args.html ?? ''));
      } else if (name === 'audit_url') {
        const res = await fetch(String(args.url), { signal: AbortSignal.timeout(10_000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = auditHtmlDocument(await res.text());
      } else if (name === 'check_robots_sitemap') {
        const base = String(args.origin).replace(/\/+$/, '');
        const [robots, sitemap] = await Promise.all([
          fetch(`${base}/robots.txt`, { signal: AbortSignal.timeout(8_000) }).then((r) => r.status).catch(() => 0),
          fetch(`${base}/sitemap.xml`, { signal: AbortSignal.timeout(8_000) }).then((r) => r.status).catch(() => 0),
        ]);
        data = { origin: base, robotsStatus: robots, sitemapStatus: sitemap };
      } else {
        return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } };
      }

      return {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: err.message }] },
      };
    }
  }

  if (id !== undefined) {
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
  return null;
}

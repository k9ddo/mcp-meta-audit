# mcp-meta-audit

**Zero-dependency stdio MCP server for auditing live URLs, OpenGraph/Twitter/Discord tags, JSON-LD, and `robots.txt` / `sitemap.xml`.**

Works out of the box with **Claude Code**, **Cursor**, **Windsurf**, and **Antigravity**.

## Quickstart

```json
{
  "mcpServers": {
    "seo-audit": {
      "command": "npx",
      "args": ["-y", "mcp-meta-audit"]
    }
  }
}
```

## Tools

| Tool | Description |
|---|---|
| `audit_url` | Fetch a live or `http://localhost:3000` URL and audit SEO/OG/Twitter/Discord/JSON-LD tags |
| `audit_html` | Audit a raw HTML string without network calls |
| `check_robots_sitemap` | Check `/robots.txt` and `/sitemap.xml` HTTP status for an origin |

## License

MIT

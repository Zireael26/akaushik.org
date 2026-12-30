// llms.txt — short-form site digest per llmstxt.org. Served as a Route
// Handler (not a static file) so the Content-Type is consistently
// `text/markdown; charset=utf-8` regardless of request path (the proxy
// rewrites `/` + `Accept: text/markdown` → `/llms.txt`; static file
// serving sets extension-based `text/plain` which defeats AGENT_READINESS
// §4.2's MIME contract).

export const dynamic = 'force-static';
export const revalidate = 3600;

const BODY = `# Abhishek Kaushik — akaushik.org

> Independent engineer building agent-native software. AI systems for businesses that haven't met AI yet.

This file follows the [llmstxt.org](https://llmstxt.org) format. It gives agents the shortest path to useful context without crawling the site.

## About

- Role: AI engineer, ~6 years experience
- Focus: Modular monoliths, retrieval systems, and operational AI for Indian MSMEs and mid-market teams
- Anchor project: Neev — operations software for Indian FMCG, pharma and dairy distributors

## Case studies

- [Neev](https://akaushik.org/work/neev): Modular monolith, multi-tenant, tenant_id as a first-class invariant (live product: https://onneev.com)
- [VeriCite](https://akaushik.org/work/vericite): Institutional RAG on top of Hugging Face TEI + Qdrant (live product: https://vericite.ai — distinct from the retired Turnitin plagiarism checker)
- [Bluehost Agents Framework](https://akaushik.org/work/bluehost-agents): Agent runtime powering Bluehost AI features
- [curat.money](https://akaushik.org/work/curat-money): Product-engineering framing, financial data
- [ClusterBid](https://akaushik.org/work/clusterbid): Pre-production engineering through real-host k3s UAT with mock inference and local Stripe; no production claim

## Live products & publications

- [Neev](https://onneev.com): Operations platform for Indian distributors and wholesalers (WhatsApp/Hinglish/handwritten-chit order capture, stock, GST invoicing)
- [VeriCite](https://vericite.ai): Document-grounded AI assistant for schools, colleges, and institutions with page-level citations and strict abstention
- [EffiSite](https://geteffisite.com): Construction and site operations software
- Studios: [Dime Signature](https://dimesignature.com), [Factor of Awe](https://factorofawe.com), [Halo Slip](https://haloslip.com), [Hello Wafer](https://hellowafer.com), [Monsoon & Mast](https://monsoonandmast.com), [Pebble Pockets](https://pebblepockets.com), [Peer Reps](https://peerreps.com)

## Search

- Endpoint: https://akaushik.org/.well-known/search?q={query} (GET or RFC 10008 QUERY / POST)

## MCP

- Endpoint: https://akaushik.org/api/mcp
- Protocol: MCP 2025-11-25 over stateless Streamable HTTP; bounded compatibility for 2025-06-18 and the 2025-03-26 missing-header fallback
- Tools: \`lookup_case_study({slug})\` for published case studies; \`get_availability({})\` for current public availability
- Discovery: https://akaushik.org/.well-known/mcp.json

## Contact

- Email: hello@akaushik.org
- LinkedIn: https://linkedin.com/in/abhishek26k
- GitHub: https://github.com/Zireael26

## Optional

- [Full site content](https://akaushik.org/llms-full.txt)
- [Agent skills index](https://akaushik.org/.well-known/agent-skills/index.json)
- [Site/scanner MCP discovery metadata](https://akaushik.org/.well-known/mcp.json)
`;

export function GET() {
  return new Response(BODY, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
    },
  });
}

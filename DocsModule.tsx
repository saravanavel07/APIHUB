/**
 * API HUB — Interactive Documentation Module
 * Section 20: Comprehensive API Catalog and Reference
 */

import React, { useState } from 'react';
import { BookOpen, ExternalLink, Copy, Check, Terminal, Code, ChevronDown, ChevronRight } from 'lucide-react';

interface EndpointDoc {
  id: string;
  name: string;
  method: 'GET' | 'POST';
  path: string;
  desc: string;
  params?: { name: string; type: string; required: boolean; desc: string }[];
  sampleRequest: string;
  sampleResponse: any;
}

export const DocsModule: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string>('weather');

  const docs: EndpointDoc[] = [
    {
      id: 'weather',
      name: 'Weather API (Open-Meteo)',
      method: 'GET',
      path: '/api/weather?city={city}',
      desc: 'Retrieves current weather, temperature, humidity, wind, and 5-day daily forecast for any global city.',
      params: [
        { name: 'city', type: 'string', required: false, desc: 'City name to query (defaults to London)' },
      ],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/weather?city=Tokyo"',
      sampleResponse: {
        location: 'Tokyo, Japan',
        coordinates: { latitude: 35.68, longitude: 139.76 },
        current: {
          temperature: 18.2,
          feelsLike: 17.5,
          humidity: 58,
          windSpeed: 11.2,
          condition: 'Mainly clear',
        },
        status: 'ONLINE',
        statusCode: 200,
        latencyMs: 142,
      },
    },
    {
      id: 'nasa',
      name: 'NASA APOD API',
      method: 'GET',
      path: '/api/nasa?date={YYYY-MM-DD}',
      desc: 'Fetches official Astronomy Picture of the Day from NASA planetary archives.',
      params: [
        { name: 'date', type: 'string', required: false, desc: 'Optional YYYY-MM-DD historical date' },
      ],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/nasa"',
      sampleResponse: {
        title: 'The Pillars of Creation',
        date: '2026-09-23',
        explanation: 'Interstellar gas and dust pillars in the Eagle Nebula...',
        mediaType: 'image',
        url: 'https://apod.nasa.gov/apod/image/...',
        status: 'ONLINE',
        statusCode: 200,
        latencyMs: 189,
      },
    },
    {
      id: 'github',
      name: 'GitHub Public REST API',
      method: 'GET',
      path: '/api/github/{username}',
      desc: 'Queries public user profile, followers, company, bio, and active open-source repositories.',
      params: [
        { name: 'username', type: 'string', required: true, desc: 'Target GitHub username' },
      ],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/github/torvalds"',
      sampleResponse: {
        username: 'torvalds',
        name: 'Linus Torvalds',
        publicRepos: 7,
        followers: 240000,
        repositories: [{ name: 'linux', stars: 195000, forks: 54000 }],
        status: 'ONLINE',
        statusCode: 200,
        latencyMs: 115,
      },
    },
    {
      id: 'posts',
      name: 'JSONPlaceholder Posts API',
      method: 'GET',
      path: '/api/posts?id={id}&limit={limit}',
      desc: 'Fetches mock blog post entities for API benchmarking and prototyping.',
      params: [
        { name: 'id', type: 'number', required: false, desc: 'Specific post ID (1-100)' },
        { name: 'limit', type: 'number', required: false, desc: 'Number of posts (defaults to 6)' },
      ],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/posts?limit=3"',
      sampleResponse: {
        data: [{ id: 1, title: 'sunt aut facere repellat', body: 'quia et suscipit...' }],
        statusCode: 200,
        status: 'ONLINE',
        latencyMs: 78,
      },
    },
    {
      id: 'currency',
      name: 'Exchange Rate & Currency API',
      method: 'GET',
      path: '/api/currency?from={from}&to={to}&amount={amount}',
      desc: 'Calculates real-time spot currency conversions via open foreign exchange benchmarks.',
      params: [
        { name: 'from', type: 'string', required: false, desc: 'Base currency ISO code (defaults to USD)' },
        { name: 'to', type: 'string', required: false, desc: 'Target currency ISO code (defaults to INR)' },
        { name: 'amount', type: 'number', required: false, desc: 'Amount to convert (defaults to 100)' },
      ],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/currency?from=USD&to=EUR&amount=250"',
      sampleResponse: {
        from: 'USD',
        to: 'EUR',
        amount: 250,
        rate: 0.92,
        convertedAmount: 230.0,
        status: 'ONLINE',
        statusCode: 200,
        latencyMs: 95,
      },
    },
    {
      id: 'news',
      name: 'Developer News Wire API',
      method: 'GET',
      path: '/api/news?topic={topic}',
      desc: 'Streams real-time developer dispatches, software engineering articles, and news.',
      params: [
        { name: 'topic', type: 'string', required: false, desc: 'Topic tag (e.g. technology, python, ai)' },
      ],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/news?topic=technology"',
      sampleResponse: {
        topic: 'technology',
        articles: [{ title: 'Building resilient API gateways', source: 'DEV Community' }],
        statusCode: 200,
        latencyMs: 120,
      },
    },
    {
      id: 'quote',
      name: 'Quote of the Day API',
      method: 'GET',
      path: '/api/quote',
      desc: 'Returns a random inspirational or software philosophy quote with author attribution.',
      params: [],
      sampleRequest: 'curl -X GET "http://localhost:3000/api/quote"',
      sampleResponse: {
        quote: 'Simplicity is prerequisite for reliability.',
        author: 'Edsger W. Dijkstra',
        statusCode: 200,
        latencyMs: 82,
      },
    },
    {
      id: 'tester',
      name: 'API Tester Workbench Proxy',
      method: 'POST',
      path: '/api/tester',
      desc: 'Proxies HTTP requests (GET, POST, PUT, DELETE) with SSRF validation, header forwarding, and latency capture.',
      params: [],
      sampleRequest: 'curl -X POST "http://localhost:3000/api/tester" -H "Content-Type: application/json" -d \'{"method":"GET","url":"https://httpbin.org/get"}\'',
      sampleResponse: {
        status: 200,
        ok: true,
        latencyMs: 165,
        data: { origin: '...' },
      },
    },
  ];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4 font-mono text-xs">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">API DOCUMENTATION</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              OpenAPI 3.0 / Swagger
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1 font-sans">
            Reference guide for gateway routes, request schemas, parameters, and live telemetry payload wrappers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-bold text-xs rounded transition-colors flex items-center gap-1.5"
          >
            <span>Open Swagger UI</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="/api/openapi.json"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#050805] hover:bg-[#0E1B10] text-[#7D8B82] hover:text-[#00FF66] border border-[#063D20] rounded text-xs transition-colors"
          >
            Raw OpenAPI JSON
          </a>
        </div>
      </div>

      {/* Endpoints List */}
      <div className="space-y-3">
        {docs.map((doc) => {
          const isExpanded = expandedId === doc.id;
          return (
            <div
              key={doc.id}
              className="bg-[#0B110C] border border-[#063D20] rounded-lg overflow-hidden transition-colors"
            >
              {/* Header Toggle */}
              <button
                onClick={() => setExpandedId(isExpanded ? '' : doc.id)}
                className="w-full px-4 py-3 bg-[#081009] flex items-center justify-between text-left hover:bg-[#0D190F] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                      doc.method === 'GET'
                        ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/30'
                        : 'bg-[#4DEEEA]/15 text-[#4DEEEA] border border-[#4DEEEA]/30'
                    }`}
                  >
                    {doc.method}
                  </span>
                  <span className="font-bold text-[#F5F5F5]">{doc.path}</span>
                  <span className="hidden sm:inline text-[#7D8B82]">· {doc.name}</span>
                </div>

                <div className="text-[#7D8B82]">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>

              {/* Expanded details */}
              {isExpanded && (
                <div className="p-4 space-y-4 border-t border-[#063D20] bg-[#0B110C]">
                  <p className="text-[#A8B6AD] font-sans leading-relaxed">{doc.desc}</p>

                  {/* Parameters Table */}
                  {doc.params && doc.params.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-[#7D8B82] font-semibold tracking-wider uppercase text-[11px]">
                        Query Parameters
                      </div>
                      <div className="border border-[#063D20] rounded overflow-hidden">
                        <table className="w-full text-left">
                          <thead className="bg-[#050805] text-[#7D8B82] border-b border-[#063D20]">
                            <tr>
                              <th className="p-2">PARAM</th>
                              <th className="p-2">TYPE</th>
                              <th className="p-2">REQUIRED</th>
                              <th className="p-2">DESCRIPTION</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#063D20]">
                            {doc.params.map((p) => (
                              <tr key={p.name} className="hover:bg-[#050805]/50">
                                <td className="p-2 text-[#00FF66] font-bold">{p.name}</td>
                                <td className="p-2 text-[#4DEEEA]">{p.type}</td>
                                <td className="p-2 text-[#7D8B82]">{p.required ? 'YES' : 'NO'}</td>
                                <td className="p-2 text-[#A8B6AD] font-sans">{p.desc}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Sample cURL command */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#7D8B82] text-[11px]">
                      <span>SAMPLE REQUEST</span>
                      <button
                        onClick={() => handleCopy(doc.sampleRequest, doc.id + '-curl')}
                        className="text-[#00FF66] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === doc.id + '-curl' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === doc.id + '-curl' ? 'Copied' : 'Copy cURL'}</span>
                      </button>
                    </div>
                    <pre className="bg-[#050805] border border-[#063D20] rounded p-2.5 text-[#00FF66] overflow-x-auto select-all">
                      {doc.sampleRequest}
                    </pre>
                  </div>

                  {/* Sample Response */}
                  <div className="space-y-1.5">
                    <div className="text-[#7D8B82] text-[11px]">EXAMPLE RESPONSE (200 OK)</div>
                    <pre className="bg-[#050805] border border-[#063D20] rounded p-2.5 text-[#A8B6AD] overflow-x-auto max-h-48 select-text">
                      {JSON.stringify(doc.sampleResponse, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

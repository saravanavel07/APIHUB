/**
 * API HUB — News & Developer Feed Module
 * Section 12: Developer and tech news feed integration
 */

import React, { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, RefreshCw, AlertTriangle, Code, Tag, Clock } from 'lucide-react';
import { api } from '../../services/api';
import { NewsArticle } from '../../types';
import { JsonViewer } from '../JsonViewer';

export const NewsModule: React.FC = () => {
  const [topic, setTopic] = useState('technology');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [latencyMs, setLatencyMs] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  const fetchNews = async (targetTopic: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getNews(targetTopic);
      setArticles(res.articles);
      setLatencyMs(res.latencyMs);
    } catch (err: any) {
      setError(err.message || 'Unable to fetch developer news.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(topic);
  }, [topic]);

  const topics = [
    { id: 'technology', label: 'Tech & Architecture' },
    { id: 'python', label: 'Python & Data' },
    { id: 'javascript', label: 'JavaScript / Node' },
    { id: 'devops', label: 'Cloud & DevOps' },
    { id: 'ai', label: 'AI & Machine Learning' },
  ];

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">DEVELOPER NEWS API</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              DEV.to Developer Wire
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Live technical articles, engineering writeups, and software architecture news.
          </p>
        </div>

        <button
          onClick={() => fetchNews(topic)}
          disabled={loading}
          className="self-start md:self-auto px-3 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-semibold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Topic Filter Chips */}
      <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
        <span className="text-[#7D8B82]">Topic:</span>
        {topics.map((t) => (
          <button
            key={t.id}
            onClick={() => setTopic(t.id)}
            className={`px-3 py-1 rounded transition-colors cursor-pointer border ${
              topic === t.id
                ? 'bg-[#00FF66]/15 text-[#00FF66] border-[#00FF66]/40 font-semibold'
                : 'bg-[#081009] text-[#7D8B82] border-[#063D20] hover:text-[#F5F5F5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>NEWS FEED ERROR</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
        </div>
      )}

      {/* Loading state */}
      {loading && articles.length === 0 && (
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-12 text-center font-mono">
          <div className="inline-block w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-xs text-[#7D8B82]">Streaming real-time developer articles...</div>
        </div>
      )}

      {/* Articles Grid */}
      {articles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#7D8B82] px-1">
            <span>Showing {articles.length} verified technical dispatches</span>
            <div className="flex items-center gap-3">
              <span>LATENCY: <strong className="text-[#00FF66] tabular-nums">{latencyMs}ms</strong></span>
              <button
                onClick={() => setShowJson(!showJson)}
                className="px-2 py-0.5 bg-[#050805] text-[#00FF66] border border-[#063D20] rounded text-[11px] flex items-center gap-1 hover:border-[#00FF66] transition-colors cursor-pointer"
              >
                <Code className="w-3 h-3" />
                <span>{showJson ? 'Hide JSON' : 'JSON'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {articles.map((art, idx) => (
              <div
                key={idx}
                className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 hover:border-[#00FF66]/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8B82] mb-2 pb-2 border-b border-[#063D20]">
                    <span className="text-[#00FF66]">{art.source}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(art.publishedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <a
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#F5F5F5] hover:text-[#00FF66] transition-colors line-clamp-2 leading-snug"
                  >
                    {art.title}
                  </a>

                  <p className="text-xs text-[#A8B6AD] mt-2 line-clamp-3 leading-relaxed">
                    {art.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-[#063D20]/60 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#7D8B82]">By {art.author}</span>
                  <a
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00FF66] hover:underline flex items-center gap-1"
                  >
                    <span>Read Article</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* JSON Viewer */}
          {showJson && (
            <JsonViewer
              data={articles}
              statusCode={200}
              latencyMs={latencyMs}
              title="NEWS API /api/news PAYLOAD"
            />
          )}
        </div>
      )}
    </div>
  );
};

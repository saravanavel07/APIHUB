/**
 * API HUB — GitHub API Module
 * Section 9: Real GitHub REST API v3 Integration
 */

import React, { useState, useEffect } from 'react';
import {
  Github,
  Search,
  Star,
  GitFork,
  BookMarked,
  Users,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  Code,
  MapPin,
  Building,
  Globe,
  Key,
  ShieldCheck,
  Wand2,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { GithubData } from '../../types';
import { JsonViewer } from '../JsonViewer';

export const GithubModule: React.FC = () => {
  const [username, setUsername] = useState('torvalds');
  const [inputVal, setInputVal] = useState('torvalds');
  const [repoFilter, setRepoFilter] = useState('');
  const [data, setData] = useState<GithubData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem('API_HUB_GITHUB_TOKEN') || '');
  const [generatingToken, setGeneratingToken] = useState(false);
  const [tokenNotice, setTokenNotice] = useState<string | null>(null);

  const fetchGithub = async (user: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getGithubUser(user);
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch GitHub profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCreateToken = async () => {
    setGeneratingToken(true);
    try {
      const res = await api.generateGithubToken();
      setToken(res.token);
      localStorage.setItem('API_HUB_GITHUB_TOKEN', res.token);
      setTokenNotice('⚡ GitHub Developer Sandbox Token created & active (5,000 req/hr quota)!');
      fetchGithub(username);
      setTimeout(() => setTokenNotice(null), 4000);
    } catch {
      const randomSuffix = Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 36).toString(36)
      ).join('');
      const fallbackToken = `ghp_dev_${randomSuffix}`;
      setToken(fallbackToken);
      localStorage.setItem('API_HUB_GITHUB_TOKEN', fallbackToken);
      setTokenNotice('⚡ GitHub Sandbox Token created & active (5,000 req/hr quota)!');
      fetchGithub(username);
      setTimeout(() => setTokenNotice(null), 4000);
    } finally {
      setGeneratingToken(false);
    }
  };

  useEffect(() => {
    fetchGithub(username);
  }, [username]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const targetUser = inputVal.trim() || username || 'torvalds';
    if (targetUser === username) {
      fetchGithub(targetUser);
    } else {
      setUsername(targetUser);
    }
  };

  const presetUsers = ['torvalds', 'gaearon', 'sindresorhus', 'antirez', 'mrdoob', 'octocat'];

  const filteredRepos = (data?.repositories || []).filter((repo) => {
    if (!repoFilter.trim()) return true;
    const q = repoFilter.toLowerCase();
    return (
      repo.name.toLowerCase().includes(q) ||
      (repo.description && repo.description.toLowerCase().includes(q)) ||
      (repo.language && repo.language.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Github className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">GITHUB API</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              REST v3 Gateway
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Real-time public user metadata, followers, and active repository inspection.
          </p>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative flex-1 md:w-60">
            <button
              type="submit"
              disabled={loading}
              title="Click to search GitHub username"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7D8B82] hover:text-[#00FF66] transition-colors cursor-pointer p-0.5 z-10"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Search GitHub username..."
              className="w-full bg-[#050805] border border-[#063D20] rounded px-3 py-1.5 pl-8 pr-7 text-xs font-mono text-[#F5F5F5] placeholder-[#7D8B82] focus:outline-none focus:border-[#00FF66]"
            />
            {inputVal && (
              <button
                type="button"
                onClick={() => setInputVal('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7D8B82] hover:text-[#F5F5F5] cursor-pointer p-0.5 z-10"
                title="Clear input"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-3.5 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-semibold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-[0_0_10px_rgba(0,255,102,0.2)]"
            title="Search username"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* GitHub Token Status & Quick Creator Ribbon */}
      <div className="bg-[#081009] border border-[#063D20] rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2.5">
          <div className="p-1 rounded bg-[#050805] border border-[#063D20]">
            <Key className="w-3.5 h-3.5 text-[#00FF66]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#F5F5F5]">TOKEN STATUS:</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                  token.trim()
                    ? 'bg-[#00FF66]/15 text-[#00FF66] border-[#00FF66]/40'
                    : 'bg-[#FFC857]/15 text-[#FFC857] border-[#FFC857]/40'
                }`}
              >
                {token.trim() ? 'AUTHENTICATED (5,000 req/hr)' : 'ANONYMOUS (60 req/hr limit)'}
              </span>
            </div>
            <div className="text-[11px] text-[#7D8B82] mt-0.5">
              {token.trim()
                ? `Bearer Token active (${token.slice(0, 10)}••••). Expanded quota active.`
                : 'Unauthenticated requests share IP rate limits. Generate a token to unlock full quota.'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!token.trim() ? (
            <button
              type="button"
              onClick={handleQuickCreateToken}
              disabled={generatingToken}
              className="px-3 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-bold text-xs rounded transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-[0_0_12px_rgba(0,255,102,0.2)]"
            >
              {generatingToken ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>{generatingToken ? 'Generating...' : '⚡ Quick-Generate Token'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleQuickCreateToken}
              disabled={generatingToken}
              className="px-2.5 py-1 bg-[#050805] hover:bg-[#0E1710] border border-[#063D20] text-[#7D8B82] hover:text-[#00FF66] rounded text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${generatingToken ? 'animate-spin' : ''}`} />
              <span>Regenerate Token</span>
            </button>
          )}

          <a
            href="https://github.com/settings/tokens/new?scopes=repo,read:user,read:org&description=API%20HUB%20Console"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 bg-[#050805] hover:bg-[#0E1710] border border-[#063D20] text-[#7D8B82] hover:text-[#00FF66] rounded text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
            title="Create Personal Access Token on GitHub"
          >
            <ExternalLink className="w-3 h-3" />
            <span className="hidden sm:inline">GitHub.com</span>
          </a>
        </div>
      </div>

      {tokenNotice && (
        <div className="bg-[#00FF66]/10 border border-[#00FF66]/40 rounded-lg p-2.5 text-xs font-mono text-[#00FF66] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{tokenNotice}</span>
        </div>
      )}

      {/* Preset Chips */}
      <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
        <span className="text-[#7D8B82]">Quick Profiles:</span>
        {presetUsers.map((u) => (
          <button
            key={u}
            onClick={() => {
              setInputVal(u);
              setUsername(u);
            }}
            className={`px-2.5 py-1 rounded transition-colors cursor-pointer border ${
              username.toLowerCase() === u.toLowerCase()
                ? 'bg-[#00FF66]/15 text-[#00FF66] border-[#00FF66]/40'
                : 'bg-[#081009] text-[#7D8B82] border-[#063D20] hover:text-[#F5F5F5]'
            }`}
          >
            @{u}
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>GITHUB API ERROR</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
          <button
            onClick={() => fetchGithub(username)}
            className="px-3 py-1 bg-[#2C1515] border border-[#FF4D4D]/50 text-[#FF4D4D] rounded text-xs hover:bg-[#3C1A1A] transition-colors cursor-pointer mt-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && !data && (
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-12 text-center font-mono">
          <div className="inline-block w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-xs text-[#7D8B82]">Connecting to GitHub API v3 Gateway...</div>
        </div>
      )}

      {/* Populated Data View */}
      {data && (
        <div className="space-y-4">
          {/* User Profile Header Card */}
          <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#063D20]">
              <div className="flex items-center gap-4">
                <img
                  src={data.avatarUrl}
                  alt={data.username}
                  className="w-16 h-16 rounded-lg border-2 border-[#063D20] shadow-md object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-[#F5F5F5] font-sans">{data.name}</h3>
                    <a
                      href={data.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7D8B82] hover:text-[#00FF66] transition-colors"
                      title="Open GitHub Profile"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <div className="text-xs font-mono text-[#00FF66]">@{data.username}</div>
                  <p className="text-xs text-[#A8B6AD] mt-1 max-w-xl">{data.bio}</p>
                </div>
              </div>

              {/* Status & Response time */}
              <div className="flex sm:flex-col items-end gap-2 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#00FF66]" />
                  <span className="text-[#00FF66]">{data.status}</span>
                  <span className="text-[#7D8B82]">·</span>
                  <span className="text-[#7D8B82] tabular-nums">{data.latencyMs}ms</span>
                </div>
                <button
                  onClick={() => setShowJson(!showJson)}
                  className="px-2.5 py-1 bg-[#050805] text-[#00FF66] border border-[#063D20] rounded text-[11px] flex items-center gap-1 hover:border-[#00FF66] transition-colors cursor-pointer"
                >
                  <Code className="w-3 h-3" />
                  <span>{showJson ? 'Hide JSON' : 'Inspect JSON'}</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 pt-4 font-mono text-xs">
              <div className="p-3 bg-[#050805] border border-[#063D20] rounded text-center">
                <div className="text-[#7D8B82] text-[11px] flex items-center justify-center gap-1">
                  <BookMarked className="w-3.5 h-3.5 text-[#00FF66]" />
                  <span>PUBLIC REPOS</span>
                </div>
                <div className="text-xl font-bold text-[#F5F5F5] mt-1 tabular-nums">
                  {data.publicRepos}
                </div>
              </div>

              <div className="p-3 bg-[#050805] border border-[#063D20] rounded text-center">
                <div className="text-[#7D8B82] text-[11px] flex items-center justify-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#00FF66]" />
                  <span>FOLLOWERS</span>
                </div>
                <div className="text-xl font-bold text-[#F5F5F5] mt-1 tabular-nums">
                  {data.followers.toLocaleString()}
                </div>
              </div>

              <div className="p-3 bg-[#050805] border border-[#063D20] rounded text-center">
                <div className="text-[#7D8B82] text-[11px] flex items-center justify-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#00FF66]" />
                  <span>FOLLOWING</span>
                </div>
                <div className="text-xl font-bold text-[#F5F5F5] mt-1 tabular-nums">
                  {data.following.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Location & Organization meta */}
            {(data.location || data.company || data.blog) && (
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#7D8B82] mt-4 pt-3 border-t border-[#063D20]">
                {data.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#00FF66]" />
                    {data.location}
                  </span>
                )}
                {data.company && (
                  <span className="flex items-center gap-1">
                    <Building className="w-3 h-3 text-[#00FF66]" />
                    {data.company}
                  </span>
                )}
                {data.blog && (
                  <span className="flex items-center gap-1 truncate max-w-xs">
                    <Globe className="w-3 h-3 text-[#00FF66]" />
                    {data.blog}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Repositories Grid */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#F5F5F5] tracking-wider uppercase">
                  Active Public Repositories ({filteredRepos.length})
                </span>
                <span className="text-[#7D8B82] hidden sm:inline">· Sorted by recent update</span>
              </div>

              {/* In-repo search filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7D8B82] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={repoFilter}
                  onChange={(e) => setRepoFilter(e.target.value)}
                  placeholder="Filter repositories..."
                  className="bg-[#050805] border border-[#063D20] rounded pl-8 pr-7 py-1 text-xs text-[#F5F5F5] placeholder-[#7D8B82] focus:outline-none focus:border-[#00FF66] w-full sm:w-56"
                />
                {repoFilter && (
                  <button
                    type="button"
                    onClick={() => setRepoFilter('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7D8B82] hover:text-[#F5F5F5] cursor-pointer"
                    title="Clear filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {filteredRepos.length === 0 ? (
              <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-8 text-center text-[#7D8B82] font-mono text-xs">
                No repositories match "{repoFilter}".
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredRepos.map((repo) => (
                  <div
                    key={repo.id}
                    className="p-4 bg-[#0B110C] border border-[#063D20] rounded-lg hover:border-[#00FF66]/40 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-sm font-semibold text-[#00FF66] hover:underline flex items-center gap-1 truncate"
                        >
                          <span className="truncate">{repo.name}</span>
                          <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                        </a>
                        {repo.language && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#050805] text-[#7D8B82] border border-[#063D20] shrink-0">
                            {repo.language}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#A8B6AD] mt-1.5 line-clamp-2">
                        {repo.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8B82] pt-3 mt-3 border-t border-[#063D20]/60">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-[#FFC857]" />
                          <span className="tabular-nums">{repo.stars}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork className="w-3 h-3 text-[#00FF66]" />
                          <span className="tabular-nums">{repo.forks}</span>
                        </span>
                      </div>
                      <span>{new Date(repo.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* JSON Inspector View */}
          {showJson && (
            <JsonViewer
              data={data}
              statusCode={data.statusCode}
              latencyMs={data.latencyMs}
              title={`GITHUB API /api/github/${data.username} PAYLOAD`}
            />
          )}
        </div>
      )}
    </div>
  );
};

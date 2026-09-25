/**
 * API HUB — JSONPlaceholder Module
 * Section 8: Demo/Test REST API Integration with Full CRUD & Column Table View
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Database,
  Search,
  RefreshCw,
  AlertTriangle,
  Code,
  ArrowRight,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  Trash2,
  Edit2,
  Check,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../../services/api';
import { PostItem } from '../../types';
import { JsonViewer } from '../JsonViewer';

type SortCol = 'id' | 'userId' | 'title' | 'length';
type SortDir = 'asc' | 'desc';

export const JsonPlaceholderModule: React.FC = () => {
  const [postId, setPostId] = useState<string>('');
  const [limit, setLimit] = useState<number>(8);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [latencyMs, setLatencyMs] = useState<number>(0);
  const [statusCode, setStatusCode] = useState<number>(200);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  // View mode: 'columns' (table) vs 'grid' (cards)
  const [viewMode, setViewMode] = useState<'columns' | 'grid'>('columns');

  // Table column sorting
  const [sortCol, setSortCol] = useState<SortCol>('id');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  // Search filter inside posts
  const [filterText, setFilterText] = useState('');

  // CRUD state
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newUserId, setNewUserId] = useState('1');
  const [createLoading, setCreateLoading] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const fetchPosts = async (idToFetch?: string, count = 8) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPosts(idToFetch || undefined, count);
      setLatencyMs(res.latencyMs);
      setStatusCode(res.statusCode);
      if (Array.isArray(res.data)) {
        setPosts(res.data);
      } else if (res.data && typeof res.data === 'object') {
        setPosts([res.data]);
      } else {
        setPosts([]);
      }
    } catch (err: any) {
      setError(err.message || 'JSONPlaceholder request failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts('', limit);
  }, [limit]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts(postId, limit);
  };

  const handleSort = (column: SortCol) => {
    if (sortCol === column) {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(column);
      setSortDir('asc');
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;

    setCreateLoading(true);
    try {
      const res = await api.createPost({
        title: newTitle.trim(),
        body: newBody.trim(),
        userId: Number(newUserId) || 1,
      });
      setPosts(prev => [res.data, ...prev]);
      setNewTitle('');
      setNewBody('');
      setIsCreating(false);
      setActionNotice(`Created post #${res.data.id} successfully!`);
      setTimeout(() => setActionNotice(null), 3000);
    } catch (err: any) {
      setError(`Failed to create post: ${err.message}`);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleUpdatePost = async (id: number) => {
    if (!editTitle.trim()) return;
    try {
      const res = await api.updatePost(id, { title: editTitle.trim() });
      setPosts(prev => prev.map(p => (p.id === id ? { ...p, title: editTitle.trim() } : p)));
      setEditingId(null);
      setActionNotice(`Updated post #${id} successfully!`);
      setTimeout(() => setActionNotice(null), 3000);
    } catch (err: any) {
      setError(`Failed to update post: ${err.message}`);
    }
  };

  const handleDeletePost = async (id: number) => {
    try {
      await api.deletePost(id);
      setPosts(prev => prev.filter(p => p.id !== id));
      setActionNotice(`Deleted post #${id} successfully!`);
      setTimeout(() => setActionNotice(null), 3000);
    } catch (err: any) {
      setError(`Failed to delete post: ${err.message}`);
    }
  };

  // Filtered & Sorted items for column table
  const sortedPosts = useMemo(() => {
    let list = [...posts];

    if (filterText.trim()) {
      const q = filterText.toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q) || String(p.id).includes(q));
    }

    list.sort((a, b) => {
      let aVal: any = a[sortCol === 'length' ? 'body' : sortCol];
      let bVal: any = b[sortCol === 'length' ? 'body' : sortCol];

      if (sortCol === 'length') {
        aVal = a.body.length;
        bVal = b.body.length;
      }

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [posts, filterText, sortCol, sortDir]);

  const renderSortIndicator = (column: SortCol) => {
    if (sortCol !== column) {
      return <ArrowUpDown className="w-3 h-3 text-[#7D8B82] opacity-40 group-hover:opacity-100" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#00FF66]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#00FF66]" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">JSONPLACEHOLDER API</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              GET/POST/PUT/DELETE
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Free REST API for testing, benchmarking, and real-time payload mutations with sortable columns.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="100"
              value={postId}
              onChange={(e) => setPostId(e.target.value)}
              placeholder="ID (1-100)"
              className="w-24 bg-[#050805] border border-[#063D20] rounded px-2.5 py-1.5 text-xs font-mono text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
            />

            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-semibold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Query</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => setIsCreating(!isCreating)}
            className="px-3 py-1.5 bg-[#081009] hover:bg-[#0E1710] border border-[#063D20] hover:border-[#00FF66] text-[#00FF66] font-mono font-semibold text-xs rounded transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Post</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#050805] border border-[#063D20] rounded p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('columns')}
              title="Columns Table View"
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewMode === 'columns' ? 'bg-[#00FF66] text-[#050805]' : 'text-[#7D8B82] hover:text-[#F5F5F5]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Cards Grid View"
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#00FF66] text-[#050805]' : 'text-[#7D8B82] hover:text-[#F5F5F5]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Action Notification Banner */}
      {actionNotice && (
        <div className="bg-[#00FF66]/10 border border-[#00FF66]/30 rounded-lg p-3 text-xs font-mono text-[#00FF66] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Create Post Inline Form */}
      {isCreating && (
        <form onSubmit={handleCreatePost} className="bg-[#0B110C] border border-[#00FF66]/40 rounded-lg p-4 font-mono text-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[#00FF66] font-bold">CREATE NEW POST (POST /api/posts)</span>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="text-[#7D8B82] hover:text-[#F5F5F5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Post title..."
                className="w-full bg-[#050805] border border-[#063D20] rounded px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
                required
              />
            </div>
            <div>
              <input
                type="number"
                value={newUserId}
                onChange={(e) => setNewUserId(e.target.value)}
                placeholder="User ID (default 1)"
                className="w-full bg-[#050805] border border-[#063D20] rounded px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
              />
            </div>
          </div>
          <div>
            <textarea
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Post payload content body..."
              rows={2}
              className="w-full bg-[#050805] border border-[#063D20] rounded px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-3 py-1.5 bg-[#081009] border border-[#063D20] text-[#7D8B82] rounded text-xs hover:text-[#F5F5F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createLoading}
              className="px-4 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-bold rounded text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{createLoading ? 'Publishing...' : 'Publish Post'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Telemetry Bar */}
      <div className="bg-[#081009] border border-[#063D20] rounded-lg px-4 py-2 flex flex-wrap items-center justify-between text-xs font-mono gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span className="text-[#7D8B82]">ENDPOINT:</span>
            <span className="text-[#F5F5F5]">
              /api/posts{postId ? `?id=${postId}` : `?limit=${limit}`}
            </span>
          </span>
          <span className="text-[#7D8B82]">·</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#00FF66]" />
            <span className="text-[#00FF66]">{statusCode} OK</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[#7D8B82]">
            RESPONSE: <strong className="text-[#00FF66] tabular-nums">{latencyMs} ms</strong>
          </span>
          <button
            onClick={() => setShowJson(!showJson)}
            className="px-2 py-0.5 bg-[#050805] text-[#00FF66] border border-[#063D20] rounded text-[11px] flex items-center gap-1 hover:border-[#00FF66] transition-colors cursor-pointer"
          >
            <Code className="w-3 h-3" />
            <span>{showJson ? 'Hide JSON' : 'JSON'}</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>JSONPLACEHOLDER ERROR</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-12 text-center font-mono">
          <div className="inline-block w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-xs text-[#7D8B82]">Fetching posts dataset...</div>
        </div>
      )}

      {/* Main Content: Working Columns Table or Grid Cards */}
      {!loading && posts.length > 0 && (
        <div className="space-y-4">
          {viewMode === 'columns' ? (
            /* Columns Table View */
            <div className="bg-[#0B110C] border border-[#063D20] rounded-lg overflow-hidden font-mono">
              <div className="bg-[#081009] px-4 py-2.5 border-b border-[#063D20] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#F5F5F5]">POST RECORD COLUMNS</span>
                  <span className="text-[10px] text-[#00FF66] px-1.5 py-0.2 rounded bg-[#063D20]">
                    {sortedPosts.length} Rows
                  </span>
                </div>
                <div className="relative">
                  <Search className="w-3 h-3 text-[#7D8B82] absolute left-2 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    placeholder="Search posts..."
                    className="bg-[#050805] border border-[#063D20] rounded pl-7 pr-2 py-0.5 text-[11px] text-[#F5F5F5] focus:outline-none focus:border-[#00FF66] w-36 sm:w-48"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#063D20] text-[#7D8B82] bg-[#050805] select-none">
                      {/* Column: ID */}
                      <th
                        onClick={() => handleSort('id')}
                        className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group w-16"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>ID</span>
                          {renderSortIndicator('id')}
                        </div>
                      </th>

                      {/* Column: USER */}
                      <th
                        onClick={() => handleSort('userId')}
                        className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group w-20"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>USER</span>
                          {renderSortIndicator('userId')}
                        </div>
                      </th>

                      {/* Column: TITLE */}
                      <th
                        onClick={() => handleSort('title')}
                        className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>TITLE</span>
                          {renderSortIndicator('title')}
                        </div>
                      </th>

                      {/* Column: LENGTH */}
                      <th
                        onClick={() => handleSort('length')}
                        className="px-4 py-3 font-semibold cursor-pointer hover:text-[#F5F5F5] group w-24"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>BYTES</span>
                          {renderSortIndicator('length')}
                        </div>
                      </th>

                      {/* Column: STATUS */}
                      <th className="px-4 py-3 font-semibold w-24">STATUS</th>

                      {/* Column: ACTIONS */}
                      <th className="px-4 py-3 font-semibold text-right w-36">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#063D20]/50">
                    {sortedPosts.map((post) => (
                      <tr key={post.id} className="hover:bg-[#0E1710] transition-colors">
                        {/* ID Column */}
                        <td className="px-4 py-3 font-bold text-[#00FF66] tabular-nums">
                          #{post.id}
                        </td>

                        {/* User Column */}
                        <td className="px-4 py-3 text-[#7D8B82] tabular-nums">
                          u_{post.userId}
                        </td>

                        {/* Title Column */}
                        <td className="px-4 py-3 text-[#F5F5F5] font-sans">
                          {editingId === post.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="bg-[#050805] border border-[#00FF66] rounded px-2 py-1 text-xs text-[#F5F5F5] w-full"
                                autoFocus
                              />
                              <button
                                onClick={() => handleUpdatePost(post.id)}
                                className="p-1 text-[#00FF66] hover:bg-[#00FF66]/10 rounded"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="p-1 text-[#7D8B82] hover:bg-white/10 rounded"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className="font-medium capitalize line-clamp-1">{post.title}</div>
                              <div className="text-[11px] text-[#7D8B82] line-clamp-1 mt-0.5">{post.body}</div>
                            </div>
                          )}
                        </td>

                        {/* Length Column */}
                        <td className="px-4 py-3 text-[#7D8B82] tabular-nums font-mono text-[11px]">
                          {post.body.length} B
                        </td>

                        {/* Status Column */}
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/30">
                            200 OK
                          </span>
                        </td>

                        {/* Actions Column */}
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(post.id);
                                setEditTitle(post.title);
                              }}
                              title="Edit post (PUT)"
                              className="p-1 hover:bg-[#00FF66]/10 text-[#7D8B82] hover:text-[#00FF66] rounded transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post.id)}
                              title="Delete post (DELETE)"
                              className="p-1 hover:bg-[#FF4D4D]/10 text-[#7D8B82] hover:text-[#FF4D4D] rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPostId(String(post.id));
                                fetchPosts(String(post.id));
                              }}
                              title="Inspect single item"
                              className="p-1 hover:bg-[#00FF66]/10 text-[#7D8B82] hover:text-[#00FF66] rounded transition-colors cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Cards Grid View */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sortedPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 hover:border-[#00FF66]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono mb-2 pb-2 border-b border-[#063D20]">
                      <span className="text-[#00FF66] font-bold">POST #{post.id}</span>
                      <span className="text-[#7D8B82]">USER ID: {post.userId}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-[#F5F5F5] font-sans capitalize line-clamp-2">
                      {post.title}
                    </h4>
                    <p className="text-xs text-[#A8B6AD] font-sans mt-2 line-clamp-3 leading-relaxed">
                      {post.body}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-[#063D20]/60 flex items-center justify-between text-[11px] font-mono text-[#7D8B82]">
                    <span className="text-[#00FF66]">200 OK</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="text-[#7D8B82] hover:text-[#FF4D4D] cursor-pointer"
                        title="Delete Post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setPostId(String(post.id));
                          fetchPosts(String(post.id));
                        }}
                        className="text-[#00FF66] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* JSON Viewer */}
          {showJson && (
            <JsonViewer
              data={sortedPosts}
              statusCode={statusCode}
              latencyMs={latencyMs}
              title="JSONPLACEHOLDER /api/posts PAYLOAD"
            />
          )}
        </div>
      )}
    </div>
  );
};

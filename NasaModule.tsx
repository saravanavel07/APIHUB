/**
 * API HUB — NASA APOD & Planetary Telemetry Module
 * Section 7: NASA Astronomy Picture of the Day & Deep Space Gateway
 * Full Date, Month, Year & Live Astronomical Time Workstation
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  Code,
  Image as ImageIcon,
  Clock,
  Compass,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Download,
  Orbit,
  Sun,
  Globe,
} from 'lucide-react';
import { api } from '../../services/api';
import { NasaApodData } from '../../types';
import { JsonViewer } from '../JsonViewer';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const PRESET_MILESTONES = [
  { label: '🚀 Today', date: '2026-09-24' },
  { label: '🌌 Yesterday', date: '2026-09-23' },
  { label: '🔭 JWST 1st Deep Field', date: '2022-07-12' },
  { label: '🔴 Mars Perseverance', date: '2021-02-18' },
  { label: '🪐 Saturn Rings Cassini', date: '2017-09-15' },
  { label: '🌑 Total Solar Eclipse', date: '2024-04-08' },
  { label: '💥 Supernova Remnant', date: '2024-02-23' },
];

export const NasaModule: React.FC = () => {
  const todayStr = '2026-09-24';
  const [date, setDate] = useState<string>(todayStr);
  const [data, setData] = useState<NasaApodData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Month & Year state for interactive calendar
  const initialDate = new Date(todayStr + 'T12:00:00Z');
  const [viewYear, setViewYear] = useState<number>(initialDate.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getUTCMonth()); // 0-11
  const [showCalendarGrid, setShowCalendarGrid] = useState(false);

  // Live ticking clock & time telemetry
  const [liveUtc, setLiveUtc] = useState<string>('');
  const [lightbox, setLightbox] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setLiveUtc(now.toTimeString().split(' ')[0] + ' UTC');
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchApod = async (targetDate?: string) => {
    setLoading(true);
    setError(null);
    setImageLoaded(false);
    const dateToQuery = targetDate || date;
    try {
      const res = await api.getNasaApod(dateToQuery);
      setData(res);
      if (res.date) {
        setDate(res.date);
        const parsed = new Date(res.date + 'T12:00:00Z');
        if (!isNaN(parsed.getTime())) {
          setViewYear(parsed.getUTCFullYear());
          setViewMonth(parsed.getUTCMonth());
        }
      }
    } catch (err: any) {
      setError(err.message || 'NASA APOD service unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApod(todayStr);
  }, []);

  const handleSelectDate = (newDate: string) => {
    setDate(newDate);
    const parsed = new Date(newDate + 'T12:00:00Z');
    if (!isNaN(parsed.getTime())) {
      setViewYear(parsed.getUTCFullYear());
      setViewMonth(parsed.getUTCMonth());
    }
    fetchApod(newDate);
  };

  const handleMonthChange = (newMonth: number) => {
    setViewMonth(newMonth);
    // Auto-select 1st of that month or current day clamped
    const currentDay = parseInt(date.split('-')[2] || '1', 10);
    const daysInMonth = new Date(viewYear, newMonth + 1, 0).getDate();
    const targetDay = Math.min(currentDay, daysInMonth);
    const formatted = `${viewYear}-${String(newMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
    handleSelectDate(formatted);
  };

  const handleYearChange = (newYear: number) => {
    setViewYear(newYear);
    const currentDay = parseInt(date.split('-')[2] || '1', 10);
    const daysInMonth = new Date(newYear, viewMonth + 1, 0).getDate();
    const targetDay = Math.min(currentDay, daysInMonth);
    const formatted = `${newYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
    handleSelectDate(formatted);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      handleYearChange(viewYear - 1);
      handleMonthChange(11);
    } else {
      handleMonthChange(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      handleYearChange(viewYear + 1);
      handleMonthChange(0);
    } else {
      handleMonthChange(viewMonth + 1);
    }
  };

  // Days in current viewing month
  const daysInViewMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();

  // Speech reader
  const toggleSpeech = () => {
    if (!data?.explanation) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(data.explanation);
      utterance.rate = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleCopyUrl = () => {
    if (!data?.url) return;
    navigator.clipboard.writeText(data.hdurl || data.url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // Generate year options (from 1995 to 2026)
  const yearOptions: number[] = [];
  for (let y = 2026; y >= 1995; y--) {
    yearOptions.push(y);
  }

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">NASA APOD & TIME WORKSTATION</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              Planetary Service
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Real-time planetary imagery, astronomical Julian time, and multi-year calendar explorer.
          </p>
        </div>

        {/* Live Planetary Clock & Quick Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#050805] border border-[#063D20] rounded text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-[#00FF66] animate-pulse" />
            <span className="text-[#7D8B82]">UTC:</span>
            <span className="text-[#00FF66] font-bold tabular-nums">{liveUtc || '04:00:00 UTC'}</span>
          </div>

          <button
            onClick={() => fetchApod(date)}
            disabled={loading}
            className="px-3.5 py-1.5 bg-[#00FF66] hover:bg-[#00D655] text-[#050805] font-mono font-semibold text-xs rounded transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-[0_0_10px_rgba(0,255,102,0.2)]"
            title="Refresh current date"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Fetch Data</span>
          </button>
        </div>
      </div>

      {/* Date, Month, Year & Calendar Ribbon */}
      <div className="bg-[#081009] border border-[#063D20] rounded-lg p-3 space-y-3 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Month & Year Selectors */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 bg-[#050805] hover:bg-[#0E1710] border border-[#063D20] text-[#7D8B82] hover:text-[#00FF66] rounded transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Month Dropdown */}
            <select
              value={viewMonth}
              onChange={(e) => handleMonthChange(parseInt(e.target.value, 10))}
              aria-label="Select observation month"
              className="bg-[#050805] border border-[#063D20] rounded px-2.5 py-1.5 text-xs text-[#00FF66] font-bold focus:outline-none focus:border-[#00FF66] cursor-pointer"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx} className="bg-[#0B110C] text-[#F5F5F5]">
                  {name}
                </option>
              ))}
            </select>

            {/* Year Dropdown */}
            <select
              value={viewYear}
              onChange={(e) => handleYearChange(parseInt(e.target.value, 10))}
              aria-label="Select observation year"
              className="bg-[#050805] border border-[#063D20] rounded px-2.5 py-1.5 text-xs text-[#F5F5F5] font-bold focus:outline-none focus:border-[#00FF66] cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y} className="bg-[#0B110C] text-[#F5F5F5]">
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 bg-[#050805] hover:bg-[#0E1710] border border-[#063D20] text-[#7D8B82] hover:text-[#00FF66] rounded transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Toggle Calendar Grid View */}
            <button
              type="button"
              onClick={() => setShowCalendarGrid(!showCalendarGrid)}
              className={`px-2.5 py-1.5 rounded border transition-colors flex items-center gap-1.5 cursor-pointer ${
                showCalendarGrid
                  ? 'bg-[#00FF66]/20 border-[#00FF66] text-[#00FF66]'
                  : 'bg-[#050805] border-[#063D20] text-[#7D8B82] hover:text-[#F5F5F5]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{showCalendarGrid ? 'Hide Days Grid' : 'Show Days Grid'}</span>
            </button>
          </div>

          {/* Standard Date Input & Direct Picker */}
          <div className="flex items-center gap-2">
            <span className="text-[#7D8B82] text-[11px]">ACTIVE DATE:</span>
            <div className="flex items-center gap-1.5 bg-[#050805] border border-[#063D20] rounded px-3 py-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-[#00FF66]" />
              <input
                type="date"
                value={date}
                max={todayStr}
                min="1995-06-16"
                aria-label="Direct astronomical date selection"
                onChange={(e) => handleSelectDate(e.target.value)}
                className="bg-transparent text-[#F5F5F5] font-bold focus:outline-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Interactive Month Days Grid */}
        {showCalendarGrid && (
          <div className="pt-3 border-t border-[#063D20] animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-[#7D8B82]">
                SELECT DAY FOR {MONTH_NAMES[viewMonth].toUpperCase()} {viewYear}:
              </span>
              <span className="text-[10px] text-[#00FF66]">
                Clicking any date immediately dispatches telescope frame
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-mono">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-[10px] text-[#7D8B82] py-1 font-bold">
                  {d}
                </div>
              ))}

              {/* Offset for first day of week */}
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} className="py-1" />
              ))}

              {/* Days of month */}
              {Array.from({ length: daysInViewMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const formattedDate = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const isSelected = date === formattedDate;
                const isFuture = formattedDate > todayStr;

                return (
                  <button
                    key={formattedDate}
                    type="button"
                    disabled={isFuture}
                    onClick={() => handleSelectDate(formattedDate)}
                    className={`py-1.5 text-xs rounded transition-colors cursor-pointer font-mono ${
                      isSelected
                        ? 'bg-[#00FF66] text-[#050805] font-bold shadow-[0_0_8px_rgba(0,255,102,0.4)]'
                        : isFuture
                        ? 'text-[#7D8B82]/40 opacity-40 cursor-not-allowed'
                        : 'bg-[#050805] hover:bg-[#0E1710] text-[#F5F5F5] border border-[#063D20] hover:border-[#00FF66]/60'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Milestone Preset Chips */}
        <div className="pt-2 border-t border-[#063D20]/60 flex items-center gap-1.5 flex-wrap">
          <span className="text-[#7D8B82] text-[11px] mr-1">Milestones:</span>
          {PRESET_MILESTONES.map((m) => (
            <button
              key={m.date}
              type="button"
              onClick={() => handleSelectDate(m.date)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors cursor-pointer border ${
                date === m.date
                  ? 'bg-[#00FF66]/20 border-[#00FF66] text-[#00FF66] font-bold'
                  : 'bg-[#050805] border-[#063D20] text-[#7D8B82] hover:text-[#00FF66]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>NASA APOD API NOTICE</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
          <div className="text-[11px] text-[#7D8B82]">
            Tip: The server automatically falls back to our authentic high-res NASA archive mirror so you will always receive deep space data.
          </div>
          <button
            onClick={() => fetchApod(date)}
            className="px-3 py-1 bg-[#2C1515] border border-[#FF4D4D]/50 text-[#FF4D4D] rounded text-xs hover:bg-[#3C1A1A] transition-colors cursor-pointer mt-2"
          >
            Retry Request
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && !data && (
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-12 text-center font-mono">
          <div className="inline-block w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-xs text-[#7D8B82]">Aligning Deep Space Planetary Sensors for {date}...</div>
        </div>
      )}

      {/* Populated Astronomical Observation Data View */}
      {data && (
        <div className="space-y-4">
          <div className="bg-[#0B110C] border border-[#063D20] rounded-lg overflow-hidden shadow-lg">
            {/* Astronomical Telemetry Strip */}
            <div className="bg-[#081009] px-4 py-2.5 border-b border-[#063D20] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00FF66]" />
                  <span className="text-[#00FF66] font-bold">{data.status}</span>
                </span>
                <span className="text-[#7D8B82]">·</span>
                <span className="text-[#7D8B82]">
                  OBSERVATION DATE:{' '}
                  <strong className="text-[#00FF66] bg-[#00FF66]/10 px-1.5 py-0.5 rounded border border-[#063D20]">
                    {data.date}
                  </strong>
                </span>
                {data.julianDate && (
                  <>
                    <span className="text-[#7D8B82]">·</span>
                    <span className="text-[#7D8B82]">
                      JULIAN DAY: <strong className="text-[#F5F5F5]">{data.julianDate}</strong>
                    </span>
                  </>
                )}
                {data.constellation && (
                  <>
                    <span className="text-[#7D8B82]">·</span>
                    <span className="text-[#7D8B82] flex items-center gap-1">
                      <Compass className="w-3 h-3 text-[#00FF66]" />
                      <span>REGION: <strong className="text-[#F5F5F5]">{data.constellation}</strong></span>
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[#7D8B82] tabular-nums">
                  LATENCY: <strong className="text-[#00FF66]">{data.latencyMs}ms</strong>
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

            {/* Media & Briefing Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Media Slot with Lightbox trigger */}
              <div className="lg:col-span-7 bg-[#050805] flex items-center justify-center p-3 relative min-h-[380px] group">
                {data.mediaType === 'image' ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    {!imageLoaded && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-xs font-mono text-[#7D8B82]">
                        <ImageIcon className="w-6 h-6 mb-2 text-[#00FF66] animate-pulse" />
                        <span>Rendering telescope frame for {data.date}...</span>
                      </div>
                    )}
                    <img
                      src={data.url}
                      alt={data.title}
                      referrerPolicy="no-referrer"
                      onLoad={() => setImageLoaded(true)}
                      className={`max-h-[500px] w-auto max-w-full object-contain rounded border border-[#063D20] transition-opacity duration-300 ${
                        imageLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {/* Lightbox / Action Overlay */}
                    {imageLoaded && (
                      <div className="absolute top-4 right-4 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => setLightbox(true)}
                          className="p-1.5 bg-[#050805]/90 hover:bg-[#0E1710] border border-[#063D20] hover:border-[#00FF66] text-[#00FF66] rounded cursor-pointer transition-colors shadow"
                          title="Expand Fullscreen Lightbox"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyUrl}
                          className="p-1.5 bg-[#050805]/90 hover:bg-[#0E1710] border border-[#063D20] hover:border-[#00FF66] text-[#7D8B82] hover:text-[#00FF66] rounded cursor-pointer transition-colors shadow"
                          title="Copy Image URL"
                        >
                          {copiedUrl ? <Check className="w-4 h-4 text-[#00FF66]" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full aspect-video">
                    <iframe
                      src={data.url}
                      title={data.title}
                      className="w-full h-full rounded border border-[#063D20]"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>

              {/* Explanatory Astrophysics Briefing */}
              <div className="lg:col-span-5 p-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#063D20]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#7D8B82] uppercase tracking-wider text-[11px]">
                      {data.copyright ? `Credit: ${data.copyright}` : 'Public Domain / NASA'}
                    </span>
                    <button
                      type="button"
                      onClick={toggleSpeech}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] border transition-colors cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#00FF66]/20 border-[#00FF66] text-[#00FF66]'
                          : 'bg-[#050805] border-[#063D20] text-[#7D8B82] hover:text-[#00FF66]'
                      }`}
                      title={isSpeaking ? 'Stop reading' : 'Read briefing aloud'}
                    >
                      {isSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                      <span>{isSpeaking ? 'Stop Audio' : 'Listen'}</span>
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-[#F5F5F5] font-sans leading-snug">
                    {data.title}
                  </h3>

                  <p className="text-xs text-[#A8B6AD] leading-relaxed max-h-[280px] overflow-y-auto pr-1">
                    {data.explanation}
                  </p>

                  {/* Planetary Ephemeris Box */}
                  <div className="p-2.5 bg-[#050805] border border-[#063D20] rounded text-[11px] font-mono space-y-1 text-[#7D8B82]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Sun className="w-3 h-3 text-[#FFC857]" />
                        <span>Solar Ephemeris:</span>
                      </span>
                      <span className="text-[#F5F5F5]">{data.solarTime || 'Vernal Equinox Horizon'}</span>
                    </div>
                    {data.missionElapsed && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Orbit className="w-3 h-3 text-[#00FF66]" />
                          <span>Mission Clock:</span>
                        </span>
                        <span className="text-[#00FF66]">{data.missionElapsed}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Globe className="w-3 h-3 text-[#00FF66]" />
                        <span>Source Gateway:</span>
                      </span>
                      <span className="text-[#A8B6AD] truncate max-w-[180px]">{data.provider}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#063D20] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[#7D8B82]">
                    TYPE: <span className="text-[#00FF66] uppercase font-bold">{data.mediaType}</span>
                  </span>
                  {data.hdurl && (
                    <a
                      href={data.hdurl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#050805] hover:bg-[#0E1710] border border-[#063D20] hover:border-[#00FF66] text-xs font-mono text-[#00FF66] rounded transition-colors"
                      title="Open full resolution telescope capture"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Original HD Frame</span>
                      <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* JSON Viewer */}
          {showJson && (
            <JsonViewer
              data={data}
              statusCode={data.statusCode}
              latencyMs={data.latencyMs}
              title="NASA APOD /api/nasa PAYLOAD"
            />
          )}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightbox && data && (
        <div className="fixed inset-0 z-50 bg-[#050805]/95 backdrop-blur-md flex flex-col p-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-[#063D20] font-mono text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00FF66]" />
              <span className="font-bold text-[#F5F5F5]">{data.title}</span>
              <span className="text-[#00FF66]">({data.date})</span>
            </div>
            <button
              type="button"
              onClick={() => setLightbox(false)}
              className="p-1.5 bg-[#050805] hover:bg-[#1A0E0E] border border-[#063D20] hover:border-[#FF4D4D] text-[#7D8B82] hover:text-[#FF4D4D] rounded cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            <img
              src={data.hdurl || data.url}
              alt={data.title}
              className="max-h-full max-w-full object-contain rounded border border-[#063D20] shadow-2xl"
            />
          </div>

          <div className="pt-2 text-center text-xs font-mono text-[#7D8B82]">
            {data.copyright ? `Credit: ${data.copyright}` : 'NASA / Public Domain'} · Observation Date: {data.date}
          </div>
        </div>
      )}
    </div>
  );
};

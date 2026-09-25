/**
 * API HUB — Weather API Module (Open-Meteo)
 * Section 6: Real Open-Meteo weather integration with location search and forecast
 */

import React, { useState, useEffect } from 'react';
import { CloudSun, Wind, Droplets, Gauge, MapPin, Search, RefreshCw, AlertTriangle, Code, Loader2, X } from 'lucide-react';
import { api } from '../../services/api';
import { WeatherData } from '../../types';
import { JsonViewer } from '../JsonViewer';

export const WeatherModule: React.FC = () => {
  const [city, setCity] = useState('London');
  const [searchInput, setSearchInput] = useState('London');
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  const fetchWeather = async (targetCity: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.getWeather(targetCity);
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve weather data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, [city]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const target = searchInput.trim() || city || 'London';
    if (target.toLowerCase() === city.toLowerCase()) {
      fetchWeather(target);
    } else {
      setCity(target);
    }
  };

  const presetCities = ['London', 'New York', 'Tokyo', 'Berlin', 'Chennai', 'Paris', 'Sydney'];

  return (
    <div className="space-y-4">
      {/* Module Header Bar */}
      <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CloudSun className="w-5 h-5 text-[#00FF66]" />
            <h2 className="text-base font-bold text-[#F5F5F5] font-mono">WEATHER API</h2>
            <span className="text-xs font-mono text-[#00FF66] bg-[#00FF66]/10 px-2 py-0.5 rounded border border-[#063D20]">
              Open-Meteo REST
            </span>
          </div>
          <p className="text-xs text-[#7D8B82] mt-1">
            Global high-resolution meteorological forecasts and current conditions.
          </p>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative flex-1 md:w-60">
            <button
              type="submit"
              disabled={loading}
              title="Click to search city weather"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7D8B82] hover:text-[#00FF66] transition-colors cursor-pointer p-0.5 z-10"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter city..."
              className="w-full bg-[#050805] border border-[#063D20] rounded px-3 py-1.5 pl-8 pr-7 text-xs font-mono text-[#F5F5F5] focus:outline-none focus:border-[#00FF66]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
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
            title="Search weather"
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

      {/* Preset Quick Chips */}
      <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
        <span className="text-[#7D8B82]">Quick Targets:</span>
        {presetCities.map((c) => (
          <button
            key={c}
            onClick={() => {
              setSearchInput(c);
              setCity(c);
            }}
            className={`px-2.5 py-1 rounded transition-colors cursor-pointer border ${
              city.toLowerCase() === c.toLowerCase()
                ? 'bg-[#00FF66]/15 text-[#00FF66] border-[#00FF66]/40'
                : 'bg-[#081009] text-[#7D8B82] border-[#063D20] hover:text-[#F5F5F5]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#1C0F0F] border border-[#FF4D4D]/40 rounded-lg p-4 font-mono text-xs text-[#F5F5F5] space-y-2">
          <div className="flex items-center gap-2 text-[#FF4D4D] font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>WEATHER API ERROR</span>
          </div>
          <p className="text-[#E0A8A8]">{error}</p>
          <button
            onClick={() => fetchWeather(city)}
            className="px-3 py-1 bg-[#2C1515] border border-[#FF4D4D]/50 text-[#FF4D4D] rounded text-xs hover:bg-[#3C1A1A] transition-colors cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && !data && (
        <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-12 text-center font-mono">
          <div className="inline-block w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-xs text-[#7D8B82]">Connecting to Open-Meteo Meteorological Gateway...</div>
        </div>
      )}

      {/* Data populated view */}
      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Main Temperature Card */}
            <div className="md:col-span-2 bg-[#0B110C] border border-[#063D20] rounded-lg p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#7D8B82]">
                    <MapPin className="w-3.5 h-3.5 text-[#00FF66]" />
                    <span>LOCATION</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="w-2 h-2 rounded-full bg-[#00FF66]" />
                    <span className="text-[#00FF66]">{data.status}</span>
                    <span className="text-[#7D8B82]">·</span>
                    <span className="text-[#7D8B82] tabular-nums">{data.latencyMs}ms</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-[#F5F5F5] font-sans mt-2">{data.location}</h3>
                <div className="text-xs font-mono text-[#7D8B82] mt-0.5">
                  Lat {data.coordinates.latitude.toFixed(2)}°, Lon {data.coordinates.longitude.toFixed(2)}°
                </div>
              </div>

              <div className="my-5 flex items-baseline gap-3">
                <span className="text-5xl font-extrabold font-mono text-[#00FF66] tracking-tight">
                  {data.current.temperature}°C
                </span>
                <span className="text-sm font-mono text-[#7D8B82]">
                  Feels like {data.current.feelsLike}°C
                </span>
              </div>

              <div className="pt-3 border-t border-[#063D20] flex items-center justify-between text-xs font-mono">
                <span className="text-[#F5F5F5] font-medium">{data.current.condition}</span>
                <span className="text-[#7D8B82]">{data.current.isDay ? 'Daytime' : 'Night'}</span>
              </div>
            </div>

            {/* Metric Gauges */}
            <div className="space-y-3">
              <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#7D8B82] mb-2">
                  <Wind className="w-4 h-4 text-[#00FF66]" />
                  <span>WIND SPEED</span>
                </div>
                <div className="text-2xl font-bold font-mono text-[#F5F5F5]">
                  {data.current.windSpeed} <span className="text-xs text-[#7D8B82]">km/h</span>
                </div>
                <div className="text-[11px] font-mono text-[#7D8B82] mt-1">10m elevation sensor</div>
              </div>

              <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#7D8B82] mb-2">
                  <Droplets className="w-4 h-4 text-[#00FF66]" />
                  <span>HUMIDITY</span>
                </div>
                <div className="text-2xl font-bold font-mono text-[#F5F5F5]">
                  {data.current.humidity}%
                </div>
                <div className="text-[11px] font-mono text-[#7D8B82] mt-1">Relative air saturation</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#7D8B82] mb-2">
                  <Gauge className="w-4 h-4 text-[#00FF66]" />
                  <span>SURFACE PRESSURE</span>
                </div>
                <div className="text-2xl font-bold font-mono text-[#F5F5F5]">
                  {data.current.pressure} <span className="text-xs text-[#7D8B82]">hPa</span>
                </div>
                <div className="text-[11px] font-mono text-[#7D8B82] mt-1">Standard atmospheric</div>
              </div>

              <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4 flex flex-col justify-between">
                <div className="text-xs font-mono text-[#7D8B82]">GATEWAY TELEMETRY</div>
                <div className="space-y-1 font-mono text-xs my-1">
                  <div className="flex justify-between">
                    <span className="text-[#7D8B82]">STATUS:</span>
                    <span className="text-[#00FF66]">200 OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D8B82]">RESPONSE:</span>
                    <span className="text-[#00FF66] tabular-nums">{data.latencyMs} ms</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowJson(!showJson)}
                  className="w-full mt-2 py-1 bg-[#050805] hover:bg-[#08150A] text-xs font-mono text-[#00FF66] border border-[#063D20] hover:border-[#00FF66]/50 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Code className="w-3 h-3" />
                  <span>{showJson ? 'Hide JSON' : 'Inspect JSON'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Daily 5-day Forecast Strip */}
          {data.daily && data.daily.time && (
            <div className="bg-[#0B110C] border border-[#063D20] rounded-lg p-4">
              <div className="text-xs font-mono font-semibold text-[#F5F5F5] mb-3">
                5-DAY TEMPERATURE OUTLOOK
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs">
                {data.daily.time.slice(0, 5).map((dateStr, idx) => (
                  <div
                    key={dateStr}
                    className="p-2.5 rounded bg-[#050805] border border-[#063D20] text-center space-y-1"
                  >
                    <div className="text-[11px] text-[#7D8B82]">
                      {new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' })}
                    </div>
                    <div className="text-sm font-bold text-[#F5F5F5]">
                      {data.daily?.temperature_2m_max[idx]}°
                    </div>
                    <div className="text-[11px] text-[#7D8B82]">
                      Min {data.daily?.temperature_2m_min[idx]}°
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* JSON Inspector View */}
          {showJson && (
            <JsonViewer
              data={data}
              statusCode={data.statusCode}
              latencyMs={data.latencyMs}
              title="OPEN-METEO /api/weather PAYLOAD"
            />
          )}
        </div>
      )}
    </div>
  );
};

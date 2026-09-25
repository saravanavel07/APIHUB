"""
Helper utilities for input sanitization, error response formatting, and weather code mapping.
"""

def map_wmo_weather_code(code: int) -> str:
    codes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snowfall",
        73: "Moderate snowfall",
        75: "Heavy snowfall",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        95: "Thunderstorm",
    }
    return codes.get(code, "Unknown")

def sanitize_string(val: str, max_len: int = 250) -> str:
    if not val:
        return ""
    return str(val).strip()[:max_len]

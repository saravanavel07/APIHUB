"""
Weather API Router (Open-Meteo)
"""

from fastapi import APIRouter, HTTPException, Query
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service
from backend.utils.helpers import map_wmo_weather_code

router = APIRouter(prefix="/api", tags=["Weather"])

@router.get("/weather")
async def get_weather(city: str = Query("London", description="Target city name")):
    try:
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json"
        geo_res, geo_ms = await api_client.get(geo_url)
        
        if geo_res.status_code != 200:
            monitoring_service.record_request("/api/weather", geo_ms, geo_res.status_code)
            raise HTTPException(status_code=geo_res.status_code, detail="Geocoding service unavailable")
            
        geo_data = geo_res.json()
        if not geo_data.get("results"):
            monitoring_service.record_request("/api/weather", geo_ms, 404)
            raise HTTPException(status_code=404, detail=f"Location '{city}' not found.")
            
        loc = geo_data["results"][0]
        lat = loc["latitude"]
        lon = loc["longitude"]
        name = loc["name"]
        country = loc.get("country", "")

        forecast_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto"
        w_res, w_ms = await api_client.get(forecast_url)
        
        total_latency = geo_ms + w_ms
        monitoring_service.record_request("/api/weather", total_latency, w_res.status_code)
        
        if w_res.status_code != 200:
            raise HTTPException(status_code=w_res.status_code, detail="Weather forecast provider error")
            
        w_data = w_res.json()
        current = w_data.get("current", {})
        code = current.get("weather_code", 0)

        return {
            "location": f"{name}, {country}".strip().rstrip(","),
            "coordinates": {"latitude": lat, "longitude": lon},
            "current": {
                "temperature": current.get("temperature_2m"),
                "feelsLike": current.get("apparent_temperature"),
                "humidity": current.get("relative_humidity_2m"),
                "windSpeed": current.get("wind_speed_10m"),
                "pressure": current.get("surface_pressure"),
                "isDay": current.get("is_day") == 1,
                "condition": map_wmo_weather_code(code),
                "weatherCode": code,
            },
            "daily": w_data.get("daily"),
            "status": "ONLINE",
            "statusCode": 200,
            "latencyMs": total_latency,
            "provider": "Open-Meteo API",
        }
    except HTTPException:
        raise
    except Exception as e:
        monitoring_service.record_request("/api/weather", 0, 500)
        raise HTTPException(status_code=500, detail=str(e))

"""
Currency Exchange API Router
"""

from fastapi import APIRouter, HTTPException, Query
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service

router = APIRouter(prefix="/api", tags=["Currency"])

@router.get("/currency")
async def get_exchange_rate(
    from_currency: str = Query("USD", alias="from", description="Base currency code (e.g. USD)"),
    to_currency: str = Query("INR", alias="to", description="Target currency code (e.g. INR)"),
    amount: float = Query(100.0, ge=0.01, description="Amount to convert")
):
    try:
        from_code = from_currency.upper()
        to_code = to_currency.upper()
        url = f"https://open.er-api.com/v6/latest/{from_code}"

        res, ms = await api_client.get(url)
        monitoring_service.record_request("/api/currency", ms, res.status_code)

        if res.status_code != 200:
            raise HTTPException(status_code=res.status_code, detail="Exchange rate provider error")

        data = res.json()
        rates = data.get("rates", {})
        if to_code not in rates:
            raise HTTPException(status_code=400, detail=f"Target currency '{to_code}' not supported.")

        rate = rates[to_code]
        converted = round(amount * rate, 2)

        return {
            "from": from_code,
            "to": to_code,
            "amount": amount,
            "rate": rate,
            "convertedAmount": converted,
            "formattedResult": f"{amount:,.2f} {from_code} = {converted:,.2f} {to_code}",
            "lastUpdateUtc": data.get("time_last_update_utc"),
            "nextUpdateUtc": data.get("time_next_update_utc"),
            "status": "ONLINE",
            "statusCode": 200,
            "latencyMs": ms,
            "provider": "Exchange Rate API (open.er-api.com)",
        }
    except HTTPException:
        raise
    except Exception as e:
        monitoring_service.record_request("/api/currency", 0, 500)
        raise HTTPException(status_code=500, detail=str(e))

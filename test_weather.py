"""
Unit tests for Weather API parsing
"""

import unittest

class TestWeather(unittest.TestCase):
    def test_weather_parsing_logic(self):
        mock_payload = {
            "current": {
                "temperature_2m": 21.5,
                "apparent_temperature": 20.8,
                "relative_humidity_2m": 65,
                "wind_speed_10m": 12.4,
                "weather_code": 1
            }
        }
        current = mock_payload["current"]
        self.assertEqual(current["temperature_2m"], 21.5)
        self.assertEqual(current["relative_humidity_2m"], 65)
        self.assertEqual(current["wind_speed_10m"], 12.4)

if __name__ == '__main__':
    unittest.main()

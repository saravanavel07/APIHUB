"""
Tests for API Client and Utils
"""

import unittest
from backend.utils.helpers import map_wmo_weather_code, sanitize_string

class TestApiClient(unittest.TestCase):
    def test_wmo_weather_code_mapping(self):
        self.assertEqual(map_wmo_weather_code(0), "Clear sky")
        self.assertEqual(map_wmo_weather_code(1), "Mainly clear")
        self.assertEqual(map_wmo_weather_code(63), "Moderate rain")
        self.assertEqual(map_wmo_weather_code(95), "Thunderstorm")
        self.assertEqual(map_wmo_weather_code(999), "Unknown")

    def test_sanitize_string(self):
        self.assertEqual(sanitize_string("  hello world  "), "hello world")
        self.assertEqual(sanitize_string("a" * 300, max_len=10), "aaaaaaaaaa")
        self.assertEqual(sanitize_string(None), "")

if __name__ == '__main__':
    unittest.main()

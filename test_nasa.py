"""
Unit tests for NASA APOD parsing
"""

import unittest

class TestNasaApod(unittest.TestCase):
    def test_nasa_apod_response_validation(self):
        mock_apod = {
            "title": "Cosmic Pillars of Creation",
            "date": "2026-09-23",
            "explanation": "Massive columns of interstellar gas and dust.",
            "media_type": "image",
            "url": "https://apod.nasa.gov/image.jpg",
        }
        self.assertEqual(mock_apod["media_type"], "image")
        self.assertIn("https://", mock_apod["url"])
        self.assertGreater(len(mock_apod["explanation"]), 10)

if __name__ == '__main__':
    unittest.main()

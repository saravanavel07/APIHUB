"""
Logger Service
Clean terminal-style logging for API requests and system events.
"""

import sys
from datetime import datetime

class APILogger:
    @staticmethod
    def info(msg: str):
        timestamp = datetime.utcnow().strftime("%H:%M:%S")
        print(f"[\033[92mAPI_HUB\033[0m][{timestamp}] > {msg}", file=sys.stdout)

    @staticmethod
    def error(msg: str):
        timestamp = datetime.utcnow().strftime("%H:%M:%S")
        print(f"[\033[91mAPI_HUB_ERR\033[0m][{timestamp}] ! {msg}", file=sys.stderr)

logger = APILogger()

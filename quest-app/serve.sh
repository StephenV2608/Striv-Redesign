#!/bin/bash
# Serves this folder at http://localhost:8643 (no caching, so edits show on reload)
cd "$(dirname "$0")" && exec python3 tools/devserver.py 8643

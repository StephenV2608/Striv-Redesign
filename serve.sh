#!/bin/bash
# Serves this folder at http://localhost:8643
cd "$(dirname "$0")" && exec python3 -m http.server 8643

#!/usr/bin/env python3
"""Static server for local testing that tells browsers not to cache (so edits show up on reload)."""
import functools, http.server, os, sys

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, fmt, *args):
        sys.stderr.write("%s\n" % (fmt % args))

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8643
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
http.server.ThreadingHTTPServer(("", port), functools.partial(NoCache, directory=root)).serve_forever()

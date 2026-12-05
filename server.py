"""Lightweight local HTTP server for Blessy's portfolio."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import threading
import webbrowser


class NoCacheStaticHandler(SimpleHTTPRequestHandler):
    """Serve static portfolio files with no-cache headers for live preview."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


def main() -> None:
    port = 8765
    root = Path(__file__).resolve().parent
    handler = partial(NoCacheStaticHandler, directory=str(root))
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    url = f"http://127.0.0.1:{port}/"
    print(f"Serving Blessy Portfolio at {url} (Press Ctrl+C to stop)")

    if "--open" in sys.argv:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        server.server_close()


if __name__ == "__main__":
    main()

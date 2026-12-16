# FILE: server.py
# The speech helper. The app sends it your voice, and it sends back the words.
# It runs on your own computer. Start it with: npm run speech

import json
import re
import tempfile
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

# ============================================================================
# SECTION 1: SETTINGS
# ============================================================================
# Why this address: 127.0.0.1 means "this computer only". Nobody else can connect.
HOST = "127.0.0.1"
PORT = 8756
MAX_BYTES = 2_000_000  # about one minute of sound
LANGUAGES = {
    item["code"]
    for item in json.loads((Path(__file__).parent / "languages.json").read_text("utf-8"))
}
OUR_APP = re.compile(r"http://(localhost|127\.0\.0\.1)(:\d+)?")


# ============================================================================
# SECTION 2: THE HELPER
# "listen" is the model. It takes a sound file and a language, and returns words.
# ============================================================================
def make_server(listen, port=PORT):
    class Helper(BaseHTTPRequestHandler):
        timeout = 10  # Stop waiting for a page that goes silent, so others get a turn.

        # --- Safety check: only pages from this computer may use the helper ---
        # Why: any website you visit could otherwise try to talk to it.
        def allowed(self):
            host = self.headers.get("Host", "").split(":")[0]
            origin = self.headers.get("Origin", "")
            return host in ("localhost", "127.0.0.1") and bool(OUR_APP.fullmatch(origin))

        def reply(self, status, body):
            data = json.dumps(body, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            if self.allowed():
                self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
                self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        # --- The browser asks first if it may send sound ---
        def do_OPTIONS(self):
            self.reply(200 if self.allowed() else 403, {})

        # --- Sound comes in, words go out ---
        def do_POST(self):
            url = urlsplit(self.path)
            language = parse_qs(url.query).get("language", [""])[0]
            size = self.headers.get("Content-Length", "")
            # Why read before saying no: Windows can lose our answer if we hang up
            # while sound is still coming in. Sound that is too long is never read.
            fits = size.isdigit() and int(size) <= MAX_BYTES
            sound = self.rfile.read(int(size)) if fits else b""
            if not self.allowed():
                return self.reply(403, {"error": "Only the app on this computer may use this."})
            if url.path != "/transcribe" or language not in LANGUAGES:
                return self.reply(400, {"error": "Unknown page or language."})
            if self.headers.get("Content-Type") != "audio/wav":
                return self.reply(400, {"error": "Send a WAV sound."})
            if len(sound) <= 44:
                return self.reply(413, {"error": "The sound is empty or too long."})
            try:
                # The folder and the sound are deleted as soon as the words are ready.
                with tempfile.TemporaryDirectory() as folder:
                    file = Path(folder) / "voice.wav"
                    file.write_bytes(sound)
                    text = listen(str(file), language)
            except Exception as error:
                print("The model could not read this sound:", repr(error))
                return self.reply(500, {"error": "The model could not read this sound."})
            self.reply(200, {"text": text})

        # --- Keep the terminal quiet ---
        def log_message(self, *_):
            pass

    return HTTPServer((HOST, port), Helper)


# ============================================================================
# SECTION 3: START
# ============================================================================
if __name__ == "__main__":
    print("Loading the speech model. The first time, it downloads about 1 GB...")
    from model import load

    server = make_server(load())
    print("Ready. Go back to the app and press Speak. Press Ctrl+C here to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Stopped.")

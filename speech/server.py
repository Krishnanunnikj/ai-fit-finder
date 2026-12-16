# The speech helper. The app sends it your voice, and it sends back the words.
# It runs on your own computer. Start it with: npm run speech

import json
import os
import re
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

# 127.0.0.1 means this computer only. Nobody else can connect.
HOST = "127.0.0.1"
PORT = 8756
MAX_BYTES = 2_000_000  # about a minute of sound
OUR_APP = re.compile(r"http://(localhost|127\.0\.0\.1)(:\d+)?")


# listen is the model: give it a sound file, get the words back.
def make_server(listen, port=PORT):
    class Helper(BaseHTTPRequestHandler):
        timeout = 10  # do not wait forever for a page that went quiet

        # Any website you visit could try to talk to this, so only let our own app in.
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

        # Browsers ask for permission before they send the sound.
        def do_OPTIONS(self):
            self.reply(200 if self.allowed() else 403, {})

        def do_POST(self):
            size = self.headers.get("Content-Length", "")
            # Read the sound even if we are about to say no. If we hang up too early,
            # Windows can lose our answer.
            fits = size.isdigit() and int(size) <= MAX_BYTES
            sound = self.rfile.read(int(size)) if fits else b""
            if not self.allowed():
                return self.reply(403, {"error": "Only the app on this computer may use this."})
            if self.path != "/transcribe":
                return self.reply(400, {"error": "Unknown page."})
            if self.headers.get("Content-Type") != "audio/wav":
                return self.reply(400, {"error": "Send a WAV sound."})
            if len(sound) <= 44:
                return self.reply(413, {"error": "The sound is empty or too long."})
            try:
                # The sound is deleted as soon as this block ends.
                with tempfile.TemporaryDirectory() as folder:
                    file = Path(folder) / "voice.wav"
                    file.write_bytes(sound)
                    text = listen(str(file))
            except Exception as error:
                print("The model could not read this sound:", repr(error))
                return self.reply(500, {"error": "The model could not read this sound."})
            self.reply(200, {"text": text})

        def log_message(self, *_):
            pass  # no need to print every request

    class Server(HTTPServer):
        # Windows happily lets two helpers share one address, and then you never know
        # which one answers. This makes the second one fail instead.
        allow_reuse_address = os.name != "nt"

    return Server((HOST, port), Helper)


if __name__ == "__main__":
    print("Loading the speech model. The first time, it downloads about 1 GB...")
    from model import NAME, load

    try:
        listen = load()
    except OSError as error:
        print(error)
        sys.exit(
            "\nCould not get the speech model. Check these three things:\n"
            "  1. You are online.\n"
            f"  2. You agreed to the rules on https://huggingface.co/{NAME}\n"
            "  3. You signed in with that same account. Type: hf auth login"
        )
    try:
        server = make_server(listen)
    except OSError:
        sys.exit("A speech helper is already running. Use that one, or stop it with Ctrl+C first.")
    print("Ready. Go back to the app and press the microphone. Press Ctrl+C here to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Stopped.")

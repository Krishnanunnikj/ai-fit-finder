# FILE: test_server.py
# Automatic checks for the speech helper. They use a pretend model, so they are fast.
# Run them with: npm run test:speech

import http.client
import json
import threading
import unittest
from pathlib import Path

from server import MAX_BYTES, make_server

# ============================================================================
# SECTION 1: A PRETEND MODEL AND A HELPER TO TEST
# ============================================================================
seen = []


def pretend_model(file, language):
    seen.append(file)
    if language == "ur":
        raise RuntimeError("broken")
    return f"नमस्ते {language} {len(Path(file).read_bytes())}"


class HelperTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = make_server(pretend_model, port=0)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def ask(self, language="hi", body=b"x" * 100, method="POST", path="/transcribe", **headers):
        headers = {"Origin": "http://localhost:5173", "Content-Type": "audio/wav"} | {
            key.replace("_", "-"): value for key, value in headers.items()
        }
        link = http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=5)
        link.request(method, f"{path}?language={language}", body, headers)
        answer = link.getresponse()
        result = answer.status, json.loads(answer.read()), answer.headers
        link.close()
        return result

    # ============================================================================
    # SECTION 2: THE CHECKS
    # ============================================================================
    def test_returns_the_words(self):
        status, body, headers = self.ask()
        self.assertEqual((status, body), (200, {"text": "नमस्ते hi 100"}))
        self.assertEqual(headers["Access-Control-Allow-Origin"], "http://localhost:5173")

    def test_deletes_the_sound(self):
        self.ask()
        self.assertFalse(Path(seen[-1]).exists())

    def test_blocks_other_websites(self):
        for origin in ("https://example.com", "http://localhost.example.com", "null", ""):
            for method in ("POST", "OPTIONS"):
                body = b"x" * 100 if method == "POST" else None
                status, _, headers = self.ask(body=body, method=method, Origin=origin)
                self.assertEqual(status, 403, origin)
                self.assertIsNone(headers["Access-Control-Allow-Origin"])

    def test_blocks_a_false_host_name(self):
        self.assertEqual(self.ask(Host="example.com")[0], 403)

    def test_says_no_to_wrong_input(self):
        self.assertEqual(self.ask(language="xx")[0], 400)
        self.assertEqual(self.ask(path="/other")[0], 400)
        self.assertEqual(self.ask(Content_Type="text/plain")[0], 400)
        self.assertEqual(self.ask(body=b"")[0], 413)
        self.assertEqual(self.ask(body=b"", Content_Length=str(MAX_BYTES + 1))[0], 413)

    def test_keeps_working_after_a_model_error(self):
        self.assertEqual(self.ask(language="ur")[0], 500)
        self.assertEqual(self.ask()[0], 200)


if __name__ == "__main__":
    unittest.main()

import json
import time
import random
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "cowrie_log", "cowrie.json")
os.makedirs(os.path.dirname(OUT), exist_ok=True)

sample_events = [
    {"timestamp":"2025-11-03T12:00:00Z","eventid":"cowrie.login.failed","src_ip":"10.0.0.55","message":"failed login for user root"},
    {"timestamp":"2025-11-03T12:00:05Z","eventid":"cowrie.session.connect","src_ip":"10.0.0.66","message":"connection to SSH port"},
    {"timestamp":"2025-11-03T12:00:10Z","eventid":"cowrie.command.input","src_ip":"10.0.0.77","message":"suspicious wget download"},
    {"timestamp":"2025-11-03T12:00:15Z","eventid":"cowrie.session.file_download","src_ip":"10.0.0.55","message":"downloaded suspicious binary"}
]

with open(OUT, "a", encoding="utf-8") as f:
    for evt in sample_events:
        f.write(json.dumps(evt) + "\n")
        f.flush()
        time.sleep(0.5)
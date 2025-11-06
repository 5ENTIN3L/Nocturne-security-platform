import os
import time
import json
import logging
from typing import Dict, Any
import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

COWRIE_LOG = os.getenv("COWRIE_LOG_PATH", "/cowrie/log/cowrie.json")
NOCTURNE_URL = os.getenv("NOCTURNE_URL", "http://backend:80/alerts/")
API_KEY = os.getenv("API_KEY", "")
POLL_INTERVAL = float(os.getenv("POLL_INTERVAL", "1.0"))
OFFSET_FILE = os.getenv("OFFSET_FILE", "/tmp/.cowrie_offset")

HEADERS = {"Content-Type": "application/json"}
if API_KEY:
    HEADERS["X-API-Key"] = API_KEY

def load_offset() -> int:
    try:
        with open(OFFSET_FILE, "r") as f:
            return int(f.read().strip() or 0)
    except Exception:
        return 0

def save_offset(n: int):
    try:
        with open(OFFSET_FILE, "w") as f:
            f.write(str(n))
    except Exception as e:
        logging.warning("Could not save offset: %s", e)

def normalize_cowrie_event(evt: Dict[str, Any]) -> Dict[str, Any]:
    """
    Map common Cowrie JSON fields to Nocturne Alert schema.
    This function is conservative: stores raw event in payload and extracts a few fields.
    """
    desc = evt.get("message") or evt.get("eventid") or json.dumps(evt)
    severity = "low"
    eventid = evt.get("eventid", "").lower()
    if "login.failed" in eventid or "authentication" in eventid:
        severity = "medium"
    if "session.connect" in eventid or "session.closed" in eventid:
        severity = "low"
    if "download" in eventid or "malware" in eventid:
        severity = "high"
    src_ip = evt.get("src_ip") or evt.get("src_host") or evt.get("src_addr")
    dst_ip = evt.get("dst_ip") or evt.get("dst_host") or evt.get("dst_addr")
    alert = {
        "description": f"Honeypot event: {desc}",
        "severity": severity,
        "source_ip": src_ip,
        "destination_ip": dst_ip,
        "alert_type": "honeypot",
        "handled": False,
        "score": None,
        "timestamp": evt.get("timestamp") or evt.get("time") or None,
        # include raw payload for audit
        "raw_event": evt,
    }
    return alert

def post_alert(alert: Dict[str, Any]) -> bool:
    payload = {
        "description": alert["description"],
        "severity": alert["severity"],
        "source_ip": alert["source_ip"],
        "destination_ip": alert["destination_ip"],
        "alert_type": alert["alert_type"],
        "handled": alert["handled"],
        # pass score as null to let Nocturne score it
    }
    # attach raw event under payload key in forwarder? Nocturne stores payload in audit; forward raw in body as additional field "payload"
    payload["payload"] = alert.get("raw_event")
    try:
        r = requests.post(NOCTURNE_URL, json=payload, headers=HEADERS, timeout=10)
        r.raise_for_status()
        logging.info("Forwarded alert to Nocturne: status=%s", r.status_code)
        return True
    except Exception as e:
        logging.error("Failed to send alert: %s", e)
        return False

def tail_and_forward():
    logging.info("Starting honeypot forwarder. cowrie_log=%s nocturne=%s", COWRIE_LOG, NOCTURNE_URL)
    offset = load_offset()
    while True:
        try:
            if not os.path.exists(COWRIE_LOG):
                time.sleep(POLL_INTERVAL)
                continue
            with open(COWRIE_LOG, "r", encoding="utf-8", errors="ignore") as fh:
                # fast-forward to offset (byte offset)
                fh.seek(offset)
                while True:
                    line = fh.readline()
                    if not line:
                        break
                    offset = fh.tell()
                    save_offset(offset)
                    try:
                        evt = json.loads(line)
                    except Exception:
                        logging.warning("Skipping non-json line")
                        continue
                    alert = normalize_cowrie_event(evt)
                    posted = post_alert(alert)
                    if not posted:
                        # back off if network failure
                        time.sleep(2)
                time.sleep(POLL_INTERVAL)
        except Exception as e:
            logging.exception("Unhandled error in forwarder loop: %s", e)
            time.sleep(2)

if __name__ == "__main__":
    tail_and_forward()
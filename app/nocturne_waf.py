import os
import re
import requests
import logging
from flask import Flask, request, Response

# --- Configuration ---
NOCTURNE_API_URL = os.getenv("NOCTURNE_API_URL", "http://nocturne-backend:8000")
NOCTURNE_API_KEY = os.getenv("NOCTURNE_API_KEY", "your_secret_api_key")
TARGET_WEBSITE_URL = os.getenv("TARGET_WEBSITE_URL", "http://your-actual-website.com")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

app = Flask(__name__)

# --- WAF Rules ---
# Simple patterns to detect common attacks. A real WAF would have a much more extensive ruleset.
WAF_RULES = {
    "SQL Injection": r"(\'|\"|--|;|\b(union|select|insert|update|delete|drop)\b)",
    "Cross-Site Scripting (XSS)": r"(<script>|alert\(|onerror=)",
    "Path Traversal": r"(\.\./|\.\.\\)",
}

def send_alert_to_nocturne(attack_type, attacker_ip, request_path, payload):
    """Sends a formatted alert to the main Nocturne backend."""
    alert_data = {
        "description": f"Website Guard blocked a potential {attack_type} attack",
        "severity": "high",
        "source_ip": attacker_ip,
        "alert_type": "waf",
        "payload": {
            "request_path": request_path,
            "malicious_payload": payload,
        }
    }
    try:
        headers = {"x-api-key": NOCTURNE_API_KEY, "Content-Type": "application/json"}
        requests.post(f"{NOCTURNE_API_URL}/alerts/", json=alert_data, headers=headers, timeout=5)
        logging.info(f"Successfully sent WAF alert to Nocturne backend for attacker {attacker_ip}.")
    except requests.RequestException as e:
        logging.error(f"Failed to send WAF alert to Nocturne backend: {e}")

def inspect_request(req):
    """Inspects the incoming request against WAF rules."""
    # Check query parameters and request body for malicious patterns
    full_request_str = str(req.query_string) + str(req.get_data())
    
    for attack_type, pattern in WAF_RULES.items():
        if re.search(pattern, full_request_str, re.IGNORECASE):
            attacker_ip = req.remote_addr
            logging.warning(f"WAF triggered: Detected {attack_type} from IP {attacker_ip}")
            send_alert_to_nocturne(attack_type, attacker_ip, req.path, full_request_str)
            return False # Block the request
    return True # Allow the request

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>', methods=['GET', 'POST', 'PUT', 'DELETE'])
def proxy(path):
    """
    Main proxy function. Inspects the request and, if safe, forwards it to the target website.
    """
    if not inspect_request(request):
        return Response("Forbidden: Your request has been blocked by our security systems.", status=403)

    # If the request is safe, forward it to the actual website
    try:
        target_url = f"{TARGET_WEBSITE_URL}/{path}"
        resp = requests.request(
            method=request.method,
            url=target_url,
            headers={key: value for (key, value) in request.headers if key != 'Host'},
            data=request.get_data(),
            cookies=request.cookies,
            allow_redirects=False)
        
        return Response(resp.content, resp.status_code, resp.raw.headers.items())
    except requests.RequestException as e:
        logging.error(f"Could not proxy request to target website: {e}")
        return Response("Error: Could not connect to the upstream server.", status=502)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)
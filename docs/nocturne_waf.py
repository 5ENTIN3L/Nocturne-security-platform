import os
import re
import requests
import logging
from flask import Flask, request, Response

# --- Configuration (Loaded from Environment Variables) ---
NOCTURNE_API_URL = os.getenv("NOCTURNE_API_URL", "http://nocturne-backend:8000")
NOCTURNE_API_KEY = os.getenv("NOCTURNE_API_KEY", "your_secret_api_key")
TARGET_WEBSITE_URL = os.getenv("TARGET_WEBSITE_URL", "http://your-actual-website.com")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

app = Flask(__name__)

# --- WAF Rules ---
# Simple patterns to detect common attacks. A real WAF would have a much more extensive ruleset.
WAF_RULES: dict[str, str] = {
    "SQL Injection": r"(\'|\"|--|;|\b(union|select|insert|update|delete|drop)\b)",
    "Cross-Site Scripting (XSS)": r"(<script>|alert\(|onerror=)",
    "Path Traversal": r"(\.\./|\.\.\\)",
}

def send_alert_to_nocturne(attack_type, attacker_ip, request_path, payload):
    """Sends a formatted alert to the main Nocturne backend."""
    alert_data: dict = {
        "description": f"Website Guard blocked a potential {attack_type} attack",
        "severity": "high",
        "source_ip": attacker_ip,
        "alert_type": "waf",
        "payload": { # Using the 'payload' field for structured context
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
    # Combine query string and body for a single inspection pass.
    # Decode to prevent issues with byte strings.
    query_string = req.query_string.decode('utf-8', errors='ignore')
    body_data = req.get_data(as_text=True)
    full_request_str = query_string + body_data

    for attack_type, pattern in WAF_RULES.items():
        if re.search(pattern, full_request_str, re.IGNORECASE):
            # Use X-Forwarded-For header if behind another proxy, otherwise fall back to remote_addr
            attacker_ip = req.headers.get('X-Forwarded-For', req.remote_addr)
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
        # Ensure the target URL doesn't end with a slash if the path is empty
        target_url = f"{TARGET_WEBSITE_URL.rstrip('/')}/{path}"
        resp = requests.request(
            method=request.method,
            url=target_url,
            params=list(request.args.items(multi=True)),
            headers={key: value for (key, value) in request.headers if key != 'Host'},
            data=request.get_data(),
            cookies=request.cookies,
            allow_redirects=False,
            stream=True, # Use stream to handle large responses efficiently
            timeout=10) # Add a timeout
        
        # Exclude headers that are automatically handled by Werkzeug or are connection-specific
        excluded_headers = ['content-encoding', 'content-length', 'transfer-encoding', 'connection']
        headers = [(name, value) for (name, value) in resp.raw.headers.items() if name.lower() not in excluded_headers]
        
        return Response(resp.iter_content(chunk_size=1024), resp.status_code, headers)
    except requests.RequestException as e:
        logging.error(f"Could not proxy request to target website: {e}")
        return Response("Error: Could not connect to the upstream server.", status=502)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)
import os
import time
import socket
import platform
import requests
import logging

# --- Configuration ---
NOCTURNE_API_URL = os.getenv("NOCTURNE_API_URL", "http://localhost:8000")
NOCTURNE_API_KEY = os.getenv("NOCTURNE_API_KEY", "your_secret_api_key")
HEARTBEAT_INTERVAL = int(os.getenv("HEARTBEAT_INTERVAL", "60")) # seconds

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def get_asset_details():
    """Gathers basic information about the host machine."""
    hostname = socket.gethostname()
    try:
        ip_address = socket.gethostbyname(hostname)
    except socket.gaierror:
        ip_address = "127.0.0.1" # Fallback for hosts that can't resolve their own IP
    
    return {
        "hostname": hostname,
        "ip_address": ip_address,
        "os_type": f"{platform.system()} {platform.release()}",
    }

def register_agent(session, asset_details):
    """Registers the agent with the Nocturne backend."""
    logging.info(f"Attempting to register asset: {asset_details['hostname']} ({asset_details['ip_address']})")
    try:
        response = session.post(f"{NOCTURNE_API_URL}/assets/", json=asset_details)
        if response.status_code == 201:
            logging.info(f"Asset registered successfully. ID: {response.json().get('id')}")
            return True
        elif response.status_code == 409: # Conflict
            logging.info("Asset already registered. Proceeding with heartbeat.")
            return True
        elif response.status_code == 401:
            logging.error("API Key Unauthorized. Check NOCTURNE_API_KEY environment variable.")
            return False
        else:
            logging.error(f"Failed to register asset. Status: {response.status_code}, Body: {response.text}")
            response.raise_for_status()
    except requests.exceptions.RequestException as e:
        logging.error(f"Could not connect to Nocturne API to register: {e}")
        return False
    return False # Should not be reached if successful or error raised

def enter_isolation_mode():
    """
    Applies rules to isolate the host.
    This is a STUB. In a real agent, this would use OS-native firewall commands.
    - Windows: netsh advfirewall
    - Linux: iptables / ufw
    The goal is to block all inbound/outbound traffic except to the Nocturne API URL.
    """
    logging.warning("ENTERING ISOLATION MODE. Applying restrictive firewall rules (simulation).")

def exit_isolation_mode():
    """
    Removes rules to bring the host back online.
    This is a STUB. It would reverse the actions of enter_isolation_mode.
    """
    logging.info("EXITING ISOLATION MODE. Restoring normal firewall rules (simulation).")

def run_heartbeat(session, asset_details):
    """Periodically sends a heartbeat to the backend."""
    asset_ip = asset_details['ip_address']
    current_state = "unknown"

    while True:
        try:
            # Report our current state and get the desired state from the server
            response = session.patch(f"{NOCTURNE_API_URL}/assets/{asset_ip}/heartbeat", json={"status": current_state})

            if response.status_code == 200:
                desired_state = response.json().get('status')
                logging.info(f"Heartbeat sent. Current state: '{current_state}', Desired state: '{desired_state}'")

                # --- State Change Logic ---
                if desired_state == "isolated" and current_state != "isolated":
                    enter_isolation_mode()
                    current_state = "isolated"
                elif desired_state == "online" and current_state == "isolated":
                    exit_isolation_mode()
                    current_state = "online"
                elif current_state == "unknown":
                    current_state = desired_state

            elif response.status_code == 401:
                logging.error("API Key Unauthorized during heartbeat. Exiting.")
                break
            else:
                logging.warning(f"Heartbeat failed. Status: {response.status_code}, Body: {response.text}")
        except requests.exceptions.RequestException as e:
            logging.error(f"Heartbeat failed to connect to Nocturne API: {e}")
        finally:
            time.sleep(HEARTBEAT_INTERVAL)

if __name__ == "__main__":
    # Ensure API_KEY is set for the agent
    if not NOCTURNE_API_KEY or NOCTURNE_API_KEY == "your_secret_api_key":
        logging.error("NOCTURNE_API_KEY environment variable is not set or is default. Agent cannot function.")
        exit(1)

    asset_details = get_asset_details()
    session = requests.Session()
    session.headers.update({"x-api-key": NOCTURNE_API_KEY})

    # Retry registration a few times if backend isn't ready yet
    for i in range(3):
        if register_agent(session, asset_details):
            break
        logging.warning(f"Registration failed, retrying in 5 seconds... ({i+1}/3)")
        time.sleep(5)
    else:
        logging.error("Failed to register agent after multiple attempts. Exiting.")
        exit(1)

    run_heartbeat(session, asset_details)
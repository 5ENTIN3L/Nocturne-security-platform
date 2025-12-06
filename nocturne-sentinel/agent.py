import time
import requests
import socket
import platform
import os
import sys
import logging
import psutil
import subprocess

# Configuration
ADMIN_URL = "http://localhost:8000/api/sentinel" 
HOSTNAME = socket.gethostname()
try:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.connect(('8.8.8.8', 80))
    IP_ADDRESS = s.getsockname()[0]
    s.close()
except:
    IP_ADDRESS = "127.0.0.1"

OS_INFO = f"{platform.system()} {platform.release()}"
VERSION = "1.1.0"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - SEGMENT - %(message)s')
logger = logging.getLogger("Sentinel")

class NocturneSentinel:
    def __init__(self):
        self.registered = False
        self.id = None

    def register(self):
        logger.info(f"Attempting to register with {ADMIN_URL}...")
        payload = {
            "hostname": HOSTNAME,
            "ip_address": IP_ADDRESS,
            "os_info": OS_INFO,
            "agent_version": VERSION
        }
        try:
            response = requests.post(f"{ADMIN_URL}/register", json=payload, timeout=5)
            if response.status_code == 200:
                data = response.json()
                self.id = data.get("id")
                self.registered = True
                logger.info(f"SUCCESS: Registered as Agent ID {self.id}")
                return True
            else:
                logger.error(f"Registration Failed: {response.text}")
                return False
        except Exception as e:
            logger.error(f"Connection Error: {e}")
            return False

    def execute_command(self, cmd_id, command, params):
        """Execute a received command and report result."""
        logger.info(f"[*] Executing command: {command} with params: {params}")
        status = "failed"
        result = "Unknown command"
        
        try:
            if command == "kill":
                # params should be pid or process name
                target = params
                if target.isdigit():
                    pid = int(target)
                    try:
                        proc = psutil.Process(pid)
                        proc.terminate()
                        result = f"Process {pid} terminated."
                        status = "completed"
                    except psutil.NoSuchProcess:
                        result = f"Process {pid} not found."
                else:
                    # Kill by name
                    count = 0
                    for proc in psutil.process_iter(['pid', 'name']):
                        if proc.info['name'] and proc.info['name'].lower() == target.lower():
                            try:
                                proc.terminate()
                                count += 1
                            except: pass
                    result = f"Terminated {count} instances of {target}."
                    status = "completed"
                
            elif command == "isolate":
                if platform.system().lower() == 'windows':
                    # Simulated for safety in this demo, but logic stands
                    subprocess.run(f'netsh advfirewall firewall add rule name="NocturneIsolate" dir=in action=block', shell=True)
                    result = "Host isolated (Netsh rule added)." 
                else:
                    result = "Isolation not supported on this OS."
                status = "completed"
                
            elif command == "ping":
                result = f"Pong! Agent is alive on {IP_ADDRESS}."
                status = "completed"
                
        except Exception as e:
            result = f"Execution failed: {e}"
            logger.error(f"Error: {e}")
            
        # Report result
        try:
            url = f"{ADMIN_URL}/command/{cmd_id}/result"
            # Using query params for simplicity as per previous analysis
            requests.post(url, params={"result": result, "status": status})
            logger.info(f"[*] Result reported: {result}")
        except Exception as e:
            logger.error(f"Failed to report result: {e}")

    def heartbeat(self):
        if not self.registered:
            return

        payload = {
            "hostname": HOSTNAME,
            "status": "online",
            "ip_address": IP_ADDRESS,
            "system_info": OS_INFO
        }
        try:
            response = requests.post(f"{ADMIN_URL}/heartbeat", json=payload, timeout=5)
            if response.status_code == 200:
                data = response.json()
                commands = data.get("commands", [])
                if commands:
                    logger.info(f"Received {len(commands)} commands")
                    for cmd in commands:
                        self.execute_command(cmd["id"], cmd["command"], cmd["params"])
            else:
                logger.warning(f"Heartbeat Warning: {response.status_code}")
        except Exception as e:
            logger.error(f"Heartbeat Error: {e}")

    def run(self):
        logger.info("Nocturne Sentinel Agent Starting...")
        
        # Initial Registration Loop
        while not self.registered:
            if self.register():
                break
            time.sleep(10) # Retry every 10s
        
        # Main Loop
        while True:
            self.heartbeat()
            time.sleep(5) 

if __name__ == "__main__":
    sentinel = NocturneSentinel()
    sentinel.run()

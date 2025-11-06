import logging
from sqlalchemy.orm import Session
from typing import Tuple, Callable, Dict

from app import models

PlaybookResult = Tuple[bool, str]
PlaybookFunction = Callable[[str, Session], PlaybookResult]

def block_ip(target: str, db_session: Session) -> PlaybookResult:
    """
    Playbook to block an IP address at the network edge.
    This is a STUB. In a real system, this would interact with a firewall API
    (e.g., Fortinet, Palo Alto, or an open-source one like pfSense/OPNsense).
    """
    try:
        logging.warning(f"[PLAYBOOK] Simulating BLOCK on IP: {target}")
        # Example: firewall_client.add_block_rule(source_ip=target)
    except Exception as e:
        return False, f"Simulated firewall block failed: {e}"
    return True, f"Successfully simulated blocking IP {target} at the firewall."

def isolate_host(target: str, db_session: Session) -> PlaybookResult:
    """
    Playbook to isolate a host from the network.
    This is a STUB. In a real system, this would trigger an action on an EDR agent.
    """
    logging.warning(f"[PLAYBOOK] Simulating ISOLATE on host with IP: {target}")
    try:
        asset = db_session.query(models.Asset).filter(models.Asset.ip_address == target).first()
        if not asset:
            return False, f"Asset with IP {target} not found for isolation."

        if getattr(asset, "status", None) == "isolated": # Use getattr for safe access
            return True, f"Asset {target} is already isolated."
        
        setattr(asset, "status", "isolated") # Set the desired state in the database
        # NO db_session.commit() here. The caller (main.py) manages the transaction.
    except Exception as e:
        return False, f"Simulated host isolation failed: {e}"
    
    return True, f"Successfully set asset {asset.hostname or target} status to 'isolated'."

def unblock_ip(target: str, db_session: Session) -> PlaybookResult:
    """
    Playbook to unblock an IP address at the network edge.
    This is the inverse of block_ip.
    """
    logging.warning(f"[PLAYBOOK] Simulating UNBLOCK on IP: {target}")
    try:
        # Example: firewall_client.remove_block_rule(source_ip=target)
        pass
    except Exception as e:
        return False, f"Simulated firewall unblock failed: {e}"
    return True, f"Successfully simulated unblocking IP {target} at the firewall."

def unisolate_host(target: str, db_session: Session) -> PlaybookResult:
    """
    Playbook to remove a host from isolation.
    This is the inverse of isolate_host.
    """
    logging.warning(f"[PLAYBOOK] Simulating UNISOLATE on host with IP: {target}")
    try:
        asset = db_session.query(models.Asset).filter(models.Asset.ip_address == target).first()
        if not asset:
            return False, f"Asset with IP {target} not found for un-isolation."
        
        if getattr(asset, "status", None) != "isolated": # Use getattr for safe access
            return True, f"Asset {target} was not isolated."

        setattr(asset, "status", "online") # Set the desired state in the database
        # NO db_session.commit() here. The caller (main.py) manages the transaction.
    except Exception as e:
        return False, f"Simulated host un-isolation failed: {e}"
    return True, f"Successfully set asset {asset.hostname or target} status to 'online'."

def no_action(target: str, db_session: Session) -> PlaybookResult:
    """A null playbook for when no action is required."""
    logging.info(f"[PLAYBOOK] No action required for target: {target or 'N/A'}")
    return True, "No action was required."

# --- Playbook Registry ---
# This registry maps action names to their corresponding functions.
# This approach is inspired by frameworks that map specific tactics to responses.
PLAYBOOK_REGISTRY: Dict[str, PlaybookFunction] = {
    "block_ip": block_ip,
    "isolate_host": isolate_host,
    "unblock_ip": unblock_ip,
    "unisolate_host": unisolate_host,
    "none": no_action,
}

REVERT_ACTION_MAP: Dict[str, str] = {
    "block_ip": "unblock_ip",
    "isolate_host": "unisolate_host",
}
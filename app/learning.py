import logging
import os
import json
from decimal import Decimal
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Tuple, Optional, cast, TYPE_CHECKING

from app import models
from app.playbooks import PLAYBOOK_REGISTRY, PlaybookResult

# Import for type checkers only (won't raise at runtime if the package is absent)
if TYPE_CHECKING:
    from ctransformers import AutoModelForCausalLM  # type: ignore

# Runtime-safe import using importlib to avoid static analyzer unresolved import warnings
import importlib
AutoModelForCausalLM = None
try:
    _ct_mod = importlib.import_module("ctransformers")
    AutoModelForCausalLM = getattr(_ct_mod, "AutoModelForCausalLM", None)
except Exception:
    AutoModelForCausalLM = None

logging.basicConfig(level=logging.INFO)

# --- Configuration for Local LLM ---
# Download a GGUF model from Hugging Face (e.g., from TheBloke)
# and place it in a 'models' directory.
# Example: https://huggingface.co/TheBloke/phi-3-mini-4k-instruct-GGUF
MODEL_PATH = os.getenv("MODEL_PATH") # e.g., "/models/phi-3-mini-4k-instruct.Q4_K_M.gguf"
TRAINING_DATA_FILE = os.getenv("TRAINING_DATA_FILE", "training_data.jsonl")

llm = None
if MODEL_PATH and os.path.exists(MODEL_PATH) and AutoModelForCausalLM:
    try:
        # For CPU: AutoModelForCausalLM.from_pretrained(MODEL_PATH, model_type="phi3")
        # For GPU: AutoModelForCausalLM.from_pretrained(MODEL_PATH, model_type="phi3", gpu_layers=50)
        llm = AutoModelForCausalLM.from_pretrained(MODEL_PATH, model_type="phi3", context_length=4096)
        logging.info(f"Successfully loaded LLM from {MODEL_PATH}")
    except Exception as e: # Catching a broad exception as ctransformers can have various init errors
        logging.error(f"Failed to load LLM model: {e}. Reporting will be text-based.")
        llm = None


def learn_from_alert(alert: models.Alert, audit_log: List[models.Audit]):
    """
    Placeholder for the AI to learn from a new alert and its context.

    In a real implementation, this could:
    1.  Extract features from the alert's payload.
    2.  Save the data to a file for offline training.
    """
    logging.info(f"Persisting data for Alert ID: {alert.id} for future training.")
    try:
        # We extract the raw payload from the 'created' audit entry
        # Use getattr to avoid SQLAlchemy Column/ColumnElement truthiness issues in static type checkers
        created_audit = next((a for a in audit_log if getattr(a, "action", None) == "created"), None)
        if created_audit is None or getattr(created_audit, "payload", None) is None:
            return

        training_example = {
            "alert_id": alert.id,
            "outcome_handled": alert.handled, # Will be updated later if handled
            "raw_event": created_audit.payload,
        }
        with open(TRAINING_DATA_FILE, "a") as f:
            f.write(json.dumps(training_example, cls=DecimalEncoder) + "\n")
    except Exception as e:
        logging.error(f"Could not save training data for alert {alert.id}: {e}")


def determine_mitigation(alert: models.Alert) -> Tuple[str, str]:
    """
    Placeholder for the AI to decide on a mitigation strategy.

    Returns a tuple of (action_name, target).
    """
    logging.info(f"[AI STUB] Determining mitigation for Alert ID: {alert.id} with score {alert.score}")

    # Cast SQLAlchemy attributes to plain Python types for safe boolean checks and proper typing
    score = cast(Optional[float], alert.score)
    dest_ip = cast(Optional[str], alert.destination_ip)
    src_ip = cast(Optional[str], alert.source_ip)
    description = cast(str, alert.description or "")

    if score is not None and score > 90 and dest_ip:
        # High-confidence threat targeting an internal device -> suggest isolating it
        return ("isolate_host", dest_ip)
    elif score is not None and score > 80 and src_ip:
        # High-confidence threat from a specific IP -> suggest blocking it.
        # In a real system, you might also check an IP reputation database here.
        return ("block_ip", src_ip)

    if "brute-force" in description.lower() and src_ip:
        return ("block_ip", src_ip)

    return ("none", "")

def execute_playbook(action: str, target: str, db_session: Session) -> PlaybookResult:
    """
    Looks up and executes a mitigation action from the playbook registry.

    This is the "actuator" part of the system. It dispatches to the correct
    playbook function based on the AI's recommendation.
    """
    logging.info(f"Executing playbook: action='{action}', target='{target}'")

    playbook_func = PLAYBOOK_REGISTRY.get(action)
    if not playbook_func:
        return False, f"Unknown playbook action '{action}'."
    
    try:
        success, result = playbook_func(target, db_session)
        return success, result
    except Exception as e:
        logging.error(f"Error executing playbook '{action}' on target '{target}': {e}")
        return False, f"An unexpected error occurred during playbook execution: {e}"


def generate_incident_report(alert: models.Alert, audit_log: List[models.Audit]) -> str:
    """
    Placeholder for the AI to generate a full incident report.

    In a real implementation, this would involve calling a generative AI model
    with the alert data and audit trail as context.
    """
    logging.info(f"Generating incident report for Alert ID: {alert.id}")

    # Construct a detailed context string for the LLM
    timeline = ""
    for entry in sorted(audit_log, key=lambda x: x.created_at):
        timeline += f"- At {entry.created_at.isoformat()}, action '{entry.action}' was performed by '{entry.actor}'.\n"
        
        # Only include the large raw event payload for the 'created' action to keep the prompt concise
        if getattr(entry, "action", None) == "created" and getattr(entry, "payload", None):
            # Create a summary of the payload, excluding the full raw event to save tokens
            summary_payload = {k: v for k, v in getattr(entry, "payload", {}).items() if k != 'payload'}
            raw_event_summary = json.dumps(summary_payload, indent=2, cls=DecimalEncoder)
            timeline += f"  - Initial Event Data Summary: {raw_event_summary}\n"

        if getattr(entry, "note", None):
            timeline += f"  - Note: {entry.note}\n"

    # If LLM is not available, return the text-based stub report
    if not llm:
        logging.warning("LLM not configured. Falling back to basic text report.")
        return f"""
    ## Incident Report: Alert {alert.id}

    **Summary**: A '{alert.severity}' severity alert titled '{alert.description}' was detected.
    **Source IP**: {alert.source_ip or 'N/A'}, **Destination IP**: {alert.destination_ip or 'N/A'}
    **AI Score**: {alert.score:.2f}
    **Timeline**:\n{timeline}
    **AI Analysis**: Model not loaded. This is a basic summary.
    """

    # Create a prompt for the local LLM
    prompt = f"""<|system|>
You are a helpful cybersecurity assistant for a small business owner who is not an IT expert.
Your task is to explain a security alert in simple, non-technical language.
Use the provided data to create a report with three sections:
1.  **What Happened (in Plain English):** Briefly describe the event.
2.  **What is the Risk?** Explain the potential danger in simple terms (e.g., "someone might be trying to steal passwords").
3.  **What Should I Do?** Give a clear, single, actionable next step. If an automated action was taken, explain it.
Output in Markdown format.
<|user|>
Generate an incident report for the following alert:

**Alert Description**: {alert.description}
**Severity**: {alert.severity}
**Source IP**: {alert.source_ip or 'N/A'}, **Destination IP**: {alert.destination_ip or 'N/A'}
**AI Threat Score**: {alert.score:.2f}

**Event Timeline & Data**:
{timeline}
<|assistant|>
"""
    logging.info("Generating report with LLM...")
    try:
        response = llm(prompt, max_new_tokens=512, temperature=0.3)
    except Exception as e:
        logging.error(f"LLM inference failed: {e}. Falling back to basic text report.")
        return f"## Incident Report: Alert {alert.id}\n\n**Summary**: LLM failed to generate report. Error: {e}\n\n**Basic Info**:\n- Description: {alert.description}\n- Severity: {alert.severity}\n- Source IP: {alert.source_ip or 'N/A'}\n- Destination IP: {alert.destination_ip or 'N/A'}\n- AI Score: {alert.score:.2f}\n\n**Timeline**:\n{timeline}"
    return response

# Helper class to handle non-serializable data types in JSON
class DecimalEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, Decimal):
            return float(o)
        return super(DecimalEncoder, self).default(o)
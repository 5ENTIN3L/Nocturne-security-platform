import os
import logging
from fastapi import FastAPI, Depends, HTTPException, Header, status
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
import datetime

from app.db import SessionLocal
from app import models
from app.schemas import AlertIn, AlertOut, AuditOut, AlertHandleRequest, MitigationSuggestion, AssetIn, AssetOut, PlaybookExecutionResult, RevertResult
from app.learning import learn_from_alert, generate_incident_report, determine_mitigation, execute_playbook
from app.ai import analyze_threat

logging.basicConfig(level=logging.INFO)
API_KEY = os.getenv("API_KEY")

app = FastAPI(
    title="Nocturne SIEM Backend",
    description="Backend API for the Nocturne SIEM. Provides endpoints for alert ingestion, asset management, and automated response.",
    version="0.3.0"
)

@app.on_event("startup")
def on_startup():
    """Create database tables on startup if SKIP_MIGRATIONS is set."""
    SKIP_MIGRATIONS = os.getenv("SKIP_MIGRATIONS", "false").lower() in ("1", "true", "yes")
    if SKIP_MIGRATIONS:
        logging.warning("SKIP_MIGRATIONS is true. Creating database tables directly.")
        from app.db import engine, Base
        Base.metadata.create_all(bind=engine)

def get_db():
    """Dependency to get a database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def require_api_key(x_api_key: Optional[str] = Header(None)):
    """Dependency to protect endpoints with an API key."""
    if not API_KEY:
        return # No key configured, so skip auth check
    if x_api_key != API_KEY:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or missing API key")

@app.get("/", tags=["Health Check"])
def root():
    """Root endpoint for basic health check."""
    return {"message": "Nocturne backend is running!"}

@app.post("/alerts/", response_model=AlertOut, status_code=status.HTTP_201_CREATED, tags=["Alerts"])
def create_alert(alert: AlertIn, _=Depends(require_api_key), db: Session = Depends(get_db)):
    """Ingest a new security alert."""
    data = alert.model_dump()
    if data.get("score") is None:
        score, explanation = analyze_threat(data.get("description", ""))
        data["score"] = score
    else:
        score = data.get("score")
        explanation = "Score provided by client."

    db_alert = models.Alert(**data)
    
    audit = models.Audit(
        actor=("api" if API_KEY else "dev"),
        action="created",
        note=None,
        ai_explanation=explanation,
        payload=data
    )
    # Associate audit with alert using the relationship, SQLAlchemy handles the FK
    audit.alert = db_alert

    db.add(db_alert)
    db.add(audit)
    try:
        db.commit()
        db.refresh(db_alert) # Refresh the parent object to load relationships
    except Exception as e:
        db.rollback()
        logging.error(f"Failed to create alert and audit log: {e}")
        raise HTTPException(status_code=500, detail=f"Database error during alert creation: {e}")

    # --- AI Learning & Mitigation Step ---
    learn_from_alert(db_alert, [audit])

    return db_alert

@app.get("/alerts/", response_model=List[AlertOut], tags=["Alerts"])
def list_alerts(limit: int = 50, offset: int = 0, db: Session = Depends(get_db)):
    """List all security alerts, sorted by most recent."""
    alerts = db.query(models.Alert).order_by(models.Alert.timestamp.desc()).limit(limit).offset(offset).all()
    return alerts

@app.get("/alerts/{alert_id}", response_model=AlertOut, tags=["Alerts"])
def get_alert(alert_id: int, db: Session = Depends(get_db)):
    """Retrieve a single alert by its ID."""
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert

@app.get("/audits/", response_model=List[AuditOut], tags=["Audits"])
def list_audits(limit: int = 50, offset: int = 0, db: Session = Depends(get_db)):
    """List all audit log entries across all alerts."""
    audits = db.query(models.Audit).order_by(models.Audit.created_at.desc()).limit(limit).offset(offset).all()
    return audits

@app.get("/alerts/{alert_id}/audits", response_model=List[AuditOut], tags=["Audits"])
def get_alert_audits(alert_id: int, limit: int = 100, offset: int = 0, db: Session = Depends(get_db)):
    """List all audit log entries for a specific alert."""
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    audits = db.query(models.Audit).filter(models.Audit.alert_id == alert_id).order_by(models.Audit.created_at.desc()).limit(limit).offset(offset).all()
    return audits

@app.patch("/alerts/{alert_id}/handle", response_model=AlertOut, tags=["Alerts"])
def handle_alert(
    alert_id: int,
    handle_request: AlertHandleRequest,
    _=Depends(require_api_key),
    db: Session = Depends(get_db),
):
    """Mark an alert as handled or unhandled and record the action in the audit log."""
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    setattr(alert, "handled", bool(handle_request.handled))
    db.add(alert)

    # Audit log for action
    audit = models.Audit(
        alert_id=alert.id,
        actor=("api" if API_KEY else "dev"),
        action="handled" if handle_request.handled else "unhandled",
        note=handle_request.note,
        ai_explanation=None,
        payload={"handled": alert.handled, "note": handle_request.note},
    )
    db.add(audit)
    try:
        db.commit()
        db.refresh(alert)
    except Exception as e:
        db.rollback()
        logging.error(f"Failed to handle alert: {e}")
        raise HTTPException(status_code=500, detail=f"Database error during alert handling: {e}")

    return alert

# --- AI & Mitigation Endpoints ---
@app.get("/alerts/{alert_id}/report", response_model=Dict[str, str], tags=["AI & Mitigation"])
def get_incident_report(alert_id: int, db: Session = Depends(get_db)):
    """
    Uses the AI agent to generate a detailed incident report for an alert.
    """
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    audits = db.query(models.Audit).filter(models.Audit.alert_id == alert_id).all()
    report_text = generate_incident_report(alert, audits)
    return {"report": report_text}

@app.get("/alerts/{alert_id}/mitigate", response_model=MitigationSuggestion, tags=["AI & Mitigation"])
def suggest_mitigation(alert_id: int, db: Session = Depends(get_db)):
    """
    Uses the AI agent to suggest a mitigation action for an alert.
    """
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    action, target = determine_mitigation(alert)

    # Generate plain-english explanations for the user
    explanation_map = {
        "block_ip": f"The system detected highly suspicious activity from the IP address {target}. We recommend blocking it to prevent a potential attack.",
        "isolate_host": f"A device on your network ({target}) is showing strong signs of a security threat. We recommend isolating it from the network to stop the threat from spreading.",
        "none": "The activity was logged, but it does not appear to be an immediate threat. No automated action is recommended at this time."
    }

    return MitigationSuggestion(
        action=action, 
        target=target, 
        justification=f"Suggested based on alert score ({getattr(alert, 'score', 'N/A')}) and description.",
        explanation=explanation_map.get(action, "An automated action was suggested by the system.")
    )

@app.post("/alerts/{alert_id}/execute_mitigation", response_model=PlaybookExecutionResult, tags=["AI & Mitigation"])
def execute_mitigation_action(alert_id: int, _=Depends(require_api_key), db: Session = Depends(get_db)):
    """
    Automatically determine and execute a mitigation playbook for an alert.
    This is the entrypoint for the "actuator" or "hands" of the system.
    """
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    action, target = determine_mitigation(alert)
    success, result = execute_playbook(action, target, db_session=db)
    
    # --- Critical Fallback: Audit every automated action ---
    audit_note = f"Playbook '{action}' executed for target '{target}'. Result: {result}"
    audit = models.Audit(
        alert_id=alert.id,
        actor="ai_agent",
        action=f"playbook_{'success' if success else 'failure'}",
        note=audit_note,
        payload={"action": action, "target": target, "success": success, "result": result}
    )
    db.add(audit)
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        logging.error(f"Failed to audit playbook execution: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to audit playbook execution: {e}")

    if not success:
        # If the playbook failed, we should raise an error to the caller
        raise HTTPException(status_code=500, detail=f"Playbook execution failed: {result}")

    return PlaybookExecutionResult(action_taken=action, target=target, success=success, result=result)

# --- Asset Management Endpoints ---

@app.post("/assets/", response_model=AssetOut, status_code=status.HTTP_201_CREATED, tags=["Assets"])
def register_asset(asset_in: AssetIn, _=Depends(require_api_key), db: Session = Depends(get_db)):
    """
    Register a new asset (device) to be monitored by Nocturne.
    Endpoint agents would call this on first run.
    """
    existing_asset = db.query(models.Asset).filter(models.Asset.ip_address == asset_in.ip_address).first()
    if existing_asset:
        raise HTTPException(status_code=409, detail="Asset with this IP address already exists.")

    db_asset = models.Asset(**asset_in.model_dump())
    try:
        db.add(db_asset)
        db.commit()
        db.refresh(db_asset)
    except Exception as e:
        db.rollback()
        logging.error(f"Failed to register asset: {e}")
        raise HTTPException(status_code=500, detail=f"Database error during asset registration: {e}")
    return db_asset

@app.get("/assets/", response_model=List[AssetOut], tags=["Assets"])
def list_assets(limit: int = 100, offset: int = 0, db: Session = Depends(get_db)):
    """List all registered assets."""
    assets = db.query(models.Asset).limit(limit).offset(offset).all()
    return assets

@app.patch("/assets/{ip_address}/heartbeat", response_model=AssetOut, tags=["Assets"])
def asset_heartbeat(ip_address: str, status_update: Dict[str, str], _=Depends(require_api_key), db: Session = Depends(get_db)):
    """
    Endpoint for agents to send heartbeats and update their status.
    """
    asset = db.query(models.Asset).filter(models.Asset.ip_address == ip_address).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")
    setattr(asset, "last_seen", datetime.datetime.utcnow())  # Use UTC time for last_seen
    if "status" in status_update and hasattr(asset, "status"):
        setattr(asset, "status", status_update["status"])
    
    try:
        db.commit()
        db.refresh(asset)
    except Exception as e:
        db.rollback()
        logging.error(f"Failed to update asset heartbeat for {ip_address}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update asset heartbeat: {e}")
    
    return asset

@app.post("/audits/{audit_id}/revert", response_model=RevertResult, tags=["AI & Mitigation"])
def revert_playbook_action(audit_id: int, _=Depends(require_api_key), db: Session = Depends(get_db)):
    """
    Reverts an automated playbook action recorded in an audit entry.
    This is the primary fallback for an admin if the AI makes a mistake.
    """
    from app.playbooks import REVERT_ACTION_MAP

    original_audit = db.query(models.Audit).filter(models.Audit.id == audit_id).first()
    if not original_audit:
        raise HTTPException(status_code=404, detail="Audit entry not found.")

    action_value = getattr(original_audit, "action", None)
    if action_value is None or not isinstance(action_value, str) or not action_value.startswith("playbook_"):
        raise HTTPException(status_code=400, detail="This audit entry is not a revertible playbook action.")

    original_payload = original_audit.payload
    original_action = original_payload.get("action")
    target = original_payload.get("target")

    revert_action = REVERT_ACTION_MAP.get(original_action)
    if not revert_action:
        raise HTTPException(status_code=400, detail=f"No revert action defined for '{original_action}'.")

    success, result = execute_playbook(revert_action, target, db_session=db)

    # Audit the revert action
    revert_audit = models.Audit(
        alert_id=original_audit.alert_id,
        actor="admin", # Assume revert is an admin-driven action
        action=f"revert_{'success' if success else 'failure'}",
        note=f"Reverting audit ID {audit_id}. Original action: '{original_action}'. Result: {result}",
        payload={"revert_action": revert_action, "target": target, "success": success}
    )
    db.add(revert_audit)
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        logging.error(f"Failed to audit revert action: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to audit revert action: {e}")

    if not success:
        raise HTTPException(status_code=500, detail=f"Revert playbook failed: {result}")

    return RevertResult(reverted_action=original_action, revert_action_taken=revert_action, target=target, success=success, result=result)

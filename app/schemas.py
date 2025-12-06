from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field

class AlertIn(BaseModel):
    description: str = Field(..., max_length=1024)
    severity: str = Field(..., max_length=32)
    source_ip: Optional[str] = Field(None, max_length=45, pattern=r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$") # IPv4 or IPv6
    destination_ip: Optional[str] = Field(None, max_length=45, pattern=r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$")
    alert_type: Optional[str] = Field(None, max_length=64)
    handled: Optional[bool] = False
    timestamp: Optional[datetime] = None
    score: Optional[float] = None
    payload: Optional[Any] = None # Accept raw event data

    # For input, we want to forbid extra fields to prevent unexpected data
    model_config = {"extra": "forbid"}

class AlertOut(AlertIn):
    id: int

    # Inherit parent config and add from_attributes
    model_config = {
        **AlertIn.model_config,
        "from_attributes": True,
    }

class AuditOut(BaseModel):
    id: int
    alert_id: Optional[int]
    actor: str = Field(..., max_length=128)
    action: str = Field(..., max_length=64)
    note: Optional[str] = Field(None, max_length=1024)
    ai_explanation: Optional[str] = Field(None, max_length=2048)
    payload: Optional[Any]
    created_at: datetime

    model_config = {"from_attributes": True}

class AlertHandleRequest(BaseModel):
    handled: Optional[bool] = True
    note: Optional[str] = Field(None, max_length=1024)

    model_config = {"extra": "forbid"}

class MitigationSuggestion(BaseModel):
    action: str # e.g., "block_ip", "isolate_host", "none"
    target: Optional[str] = None # e.g., the IP address or hostname
    justification: str
    explanation: str # A plain-english explanation for the user

class PlaybookExecutionResult(BaseModel):
    action_taken: str
    target: Optional[str]
    success: bool
    result: str

class RevertResult(BaseModel):
    reverted_action: str
    revert_action_taken: str
    target: Optional[str]
    success: bool
    result: str

class AssetIn(BaseModel):
    ip_address: str = Field(..., max_length=45, pattern=r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$")
    hostname: Optional[str] = Field(None, max_length=255)
    mac_address: Optional[str] = Field(None, max_length=17, pattern=r"^([0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$")
    os_type: Optional[str] = Field(None, max_length=64)

    model_config = {"extra": "forbid"}

class AssetOut(AssetIn):
    id: int
    status: str
    last_seen: datetime

    # Inherit parent config and add from_attributes
    model_config = {
        **AssetIn.model_config,
        "from_attributes": True,
    }

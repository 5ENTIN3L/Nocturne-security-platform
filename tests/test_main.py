import json
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app, get_db
from app.db import Base
from app import models

# create an in-memory SQLite DB for tests
SQLITE_URL = "sqlite:///:memory:"
engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# create tables
Base.metadata.create_all(bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

def test_create_and_get_alert():
    payload = {
        "description": "Suspicious activity: possible malware detected from 10.0.0.5",
        "severity": "high",
        "source_ip": "10.0.0.5",
        "destination_ip": "10.0.0.10",
        "alert_type": "network"
    }
    r = client.post("/alerts/", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert "id" in data
    assert data["severity"] == "high"
    assert data["score"] is not None

    alert_id = data["id"]
    r2 = client.get(f"/alerts/{alert_id}")
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["id"] == alert_id
    assert d2["description"].startswith("Suspicious activity")
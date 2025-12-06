# 🌙 Nocturne SIEM - Complete Setup Guide

## Quick Start (5 minutes)

### Backend Setup

```bash
cd nocturne-backend

# Option 1: Automated Quick Start (Recommended)
python scripts/quick_start.py

# Option 2: Manual Setup
python scripts/setup_dev.py
python scripts/generate_sample_data.py
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup (New Terminal)

```bash
cd nocturne-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## Access Points

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## Testing the System

### 1. View Live Alerts

Navigate to http://localhost:3000 and click on "Alerts" tab

### 2. Create Test Alert via API

```bash
curl -X POST http://localhost:8000/api/honeypots/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "test-honeypot",
    "type": "cowrie",
    "host": "10.0.1.5",
    "port": 2222
  }'
```

### 3. Train ML Models

```python
from app.services.ml_service import MLService
from app.db import SessionLocal

ml_service = MLService()
db = SessionLocal()

# Train models
classifier_id = ml_service.train_supervised_classifier(db)
anomaly_id = ml_service.train_anomaly_detector(db)

print(f"Models trained: {classifier_id}, {anomaly_id}")
```

### 4. Execute Mitigation

```bash
# Get alert ID first
curl http://localhost:8000/api/honeypots/alerts

# Execute mitigation for alert ID 1
curl -X POST http://localhost:8000/alerts/1/execute_mitigation
```

## Project Structure


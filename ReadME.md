# Nocturne SIEM Backend

This repository contains the backend service for **Nocturne**, a lightweight, AI-powered Security Information and Event Management (SIEM) platform designed for Small and Medium-sized Businesses (SMEs).

The goal of Nocturne is to provide automated security monitoring, threat analysis, and response capabilities in environments that may lack a dedicated security team or extensive hardware resources.

## Core Features

- **AI-Powered Analysis**: Ingests security alerts and uses a local LLM to generate plain-English incident reports, explaining what happened, the risk, and what to do.
- **Automated Mitigation**: An AI agent suggests and executes response playbooks (e.g., `block_ip`, `isolate_host`) based on threat severity.
- **Asset Management**: Discovers and tracks all monitored devices on the network.
- **Complete Audit Trail**: Every action, whether by a user or the AI, is logged for full transparency.
- **Admin Fallback**: A dedicated API endpoint allows an administrator to instantly revert any automated action taken by the AI.
- **Lightweight Endpoint Agent**: A simple Python agent for endpoints to register with the backend, send heartbeats, and receive commands.

## Tech Stack

- **Framework**: FastAPI
- **Database**: PostgreSQL with SQLAlchemy ORM and Alembic for migrations.
- **AI/ML**: `ctransformers` for running local, open-source LLMs (e.g., Phi-3, Llama).
- **Containerization**: Docker & Docker Compose.
- **Core Language**: Python 3.12

## Getting Started

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd nocturne-backend
```

### 2. Configure Environment
Create a `.env` file by copying the example. This file stores your secrets and configuration.
```bash
# For Windows (PowerShell)
copy .env.example .env

# For Linux/macOS
cp .env.example .env
```
Now, edit the `.env` file and set a secure `API_KEY`. For local development and demos, you can set `SKIP_MIGRATIONS=true`.

### 3. Run the Application
Use Docker Compose to build and run the backend and database services.
```bash
docker compose up --build -d
```
The API will be available at `http://localhost:8000`.

### 4. Access API Documentation
Once running, you can access the interactive API documentation (Swagger UI) at:
`http://localhost:8000/docs`

## Project Structure
```
/
├── alembic/              # Database migration scripts
├── app/                  # Main application source code
│   ├── ai.py             # Rule-based threat scoring
│   ├── learning.py       # LLM reporting and mitigation logic
│   ├── playbooks.py      # Automated response playbooks
│   ├── main.py           # FastAPI endpoints
│   ├── models.py         # SQLAlchemy DB models
│   └── schemas.py        # Pydantic data schemas
├── docs/                 # Project documentation
├── .gitignore
├── docker-compose.yml
├── Dockerfile
└── ReadME.md
```

## License
This project is licensed under the MIT License.

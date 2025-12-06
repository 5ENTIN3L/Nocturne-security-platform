# System Architecture

Nocturne is designed as a modular system with a central command-and-control backend. The default Docker Compose setup includes the core backend, a database, and an integrated honeypot.

## Core Components

The following components form the central brain of the system and are included in the default `docker-compose` setup.

1.  **Nocturne Backend (FastAPI Application)**
    - **Role**: The command-and-control center. It receives alerts from all protection modules, runs AI analysis, executes playbooks, and serves data to the frontend.

2.  **Database (PostgreSQL)**
    - **Role**: The system's persistent memory, storing all alerts, assets, and audit logs.

3.  **Frontend Dashboard (React - Future)**
    - **Role**: The future user-facing interface for viewing alerts, reports, and managing the system.

4.  **Honeypot (Cowrie) & Log Forwarder**
    - **Role**: Acts as a decoy to capture and analyze unauthorized login attempts (e.g., via SSH or Telnet).
    - **Functionality**: The `honeypot` service simulates vulnerable services. The `honeypot-forwarder` service watches the honeypot's log files, normalizes events into Nocturne alerts, and sends them to the backend for analysis.

## Optional Protection Modules (Choose What You Need)

These are additional components that can be deployed to expand Nocturne's protective capabilities.

1.  **Endpoint Guard (EDR Agent)**
    - **Component**: `nocturne_agent.py`
    - **Use Case**: Protects employee computers and servers.
    - **Functionality**: Monitors the host machine, registers itself as an `Asset`, sends heartbeats, and executes commands from the backend (e.g., "isolate host").

2.  **Website Guard (WAF)**
    - **Component**: `nocturne-waf.py` (prototype)
    - **Use Case**: Protects a public-facing website.
    - **Functionality**: Acts as a reverse proxy in front of the website. It inspects all incoming traffic for attack patterns (SQL Injection, XSS), blocks malicious requests, and sends a detailed `alert` to the Nocturne Backend.
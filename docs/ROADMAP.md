# Project Roadmap

## Current Status (v0.3.0 - "Orion")

The backend is feature-complete and serves as a robust Minimum Viable Product (MVP).

### Completed Features:
- [x] Alert ingestion and AI scoring.
- [x] Asset registration and heartbeat monitoring.
- [x] Local LLM integration for plain-English incident reporting.
- [x] Modular playbook engine for automated mitigation (`block_ip`, `isolate_host`).
- [x] Audited admin revert functionality for all automated actions.
- [x] Functional prototype of a Python-based endpoint agent.
- [x] Full containerization with Docker and Docker Compose.
- [x] Database migrations with Alembic.

## Next Steps (The Path to v1.0)

1.  **Frontend Dashboard (High Priority)**: Build the React-based user interface. This is the primary way users will interact with Nocturne.
2.  **Agent Installers**: Package the `nocturne_agent.py` script into user-friendly, one-click installers for Windows (`.msi`), macOS (`.pkg`), and Linux (`.deb`/`.rpm`). The installer must handle running the agent as a background service.
3.  **Real Playbook Integrations**: Replace the current playbook stubs with functions that execute real commands (e.g., using `iptables` on Linux, `netsh` on Windows, or making API calls to cloud firewalls).
4.  **Website Guard (WAF) Component**: Develop the reverse-proxy service that inspects web traffic, blocks attacks, and forwards alerts to the Nocturne backend.

## Future Goals (Post v1.0)
- **Advanced Authentication**: Implement JWT/OAuth2 for secure user and agent authentication.
- **Threat Intelligence Feeds**: Integrate external threat feeds to enrich alerts and improve AI scoring.
- **CI/CD Pipeline**: Set up automated testing and deployment pipelines.
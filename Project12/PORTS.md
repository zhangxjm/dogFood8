# Port List - Ocean Environment Stereo Monitoring System

## Web Services

| Port | Protocol | Service | Description |
|------|----------|---------|-------------|
| 5000 | TCP | Flask Web Server | Main web interface and REST API |

## ZMQ (ZeroMQ) Communication

| Port | Protocol | Service | Description |
|------|----------|---------|-------------|
| 5555 | TCP | ZMQ Publisher | Data publishing (PUB socket) |
| 5556 | TCP | ZMQ Subscriber | Data subscription (SUB socket) |
| 5557 | TCP | ZMQ Data Processor | Data processing pipeline (PULL socket) |

## Docker Services (Optional)

| Port | Protocol | Service | Description |
|------|----------|---------|-------------|
| 6379 | TCP | Redis | Cache and message broker (optional) |

## Port Configuration

All ports can be customized via environment variables:

- FLASK_PORT (default: 5000) - Web server port
- ZMQ_PUB_PORT (default: 5555) - ZMQ publisher port
- ZMQ_SUB_PORT (default: 5556) - ZMQ subscriber port
- ZMQ_PROC_PORT (default: 5557) - ZMQ processor port

## Firewall Notes

For production deployment, ensure these ports are accessible:
- Port 5000: Required for web access
- Ports 5555-5557: Required for internal ZMQ communication (can be restricted to localhost)
- Port 6379: Required only if using Redis (optional)

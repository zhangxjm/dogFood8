# Edu Metaverse Classroom - Ports

This document lists all ports used by the Education Metaverse Virtual Classroom system.

## Port Allocations

| Service | Port | Protocol | Description | Access |
|---------|------|----------|-------------|--------|
| Next.js Web Application | 3000 | HTTP/TCP | Main web interface, API routes, SSR | Public |
| Socket.IO Signaling Server | 3001 | HTTP/WebSocket | WebRTC signaling, real-time messaging | Public |
| Redis (Docker optional) | 6379 | TCP | Caching, session management, rate limiting | Internal |
| SQLite Database | N/A | N/A | File-based database, no network port | Local |

## Default URLs

- Main Application: http://localhost:3000
- Signaling Health: http://localhost:3001/health
- API Health: http://localhost:3000/api/health

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Teacher | teacher@edu.com | teacher123 |
| Student | student@edu.com | student123 |
| Admin | admin@edu.com | admin123 |

## Firewall Requirements

Ensure the following ports are open if deploying publicly:

- **Port 3000 (TCP)**: Required for web access
- **Port 3001 (TCP)**: Required for WebRTC signaling and real-time features

## WebRTC Notes

WebRTC uses dynamic UDP ports for media transport (typically in the range 1024-65535).
These are negotiated dynamically and do not need to be explicitly opened in most firewall configurations.

STUN server used: stun.l.google.com:19302

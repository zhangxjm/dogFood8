# Port List for Railway Signal Monitoring System

## Backend Services

| Port | Service | Description | Access URL |
|------|---------|-------------|------------|
| 3000 | Main Application | Go backend web server and API | http://localhost:3000 |
| /ws | WebSocket | Real-time data push endpoint | ws://localhost:3000/ws |

## Docker Services

| Port | Service | Container Name | Description | Access URL |
|------|---------|----------------|-------------|------------|
| 4001 | RQLite HTTP API | signal-monitor-rqlite | Distributed database HTTP interface | http://localhost:4001 |
| 4002 | RQLite Raft | signal-monitor-rqlite | Raft consensus protocol port | - |
| 8080 | GeoServer | signal-monitor-geoserver | GIS server web interface | http://localhost:8080/geoserver |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Web UI home page |
| GET | /api/devices | Get all device list |
| GET | /api/devices/{id} | Get device details |
| GET | /api/alarms | Get alarm records |
| GET | /api/alarms/active | Get active alarms |
| POST | /api/alarms/{id}/acknowledge | Acknowledge an alarm |
| GET | /api/waveform/{deviceId} | Get waveform history data |
| GET | /api/lines | Get railway lines |
| GET | /api/stats | Get system statistics |
| WS | /ws | WebSocket real-time data |

## Default Credentials

| Service | Username | Password |
|---------|----------|----------|
| GeoServer | admin | geoserver123 |

## Database

- SQLite Database: ./data/signal_monitor.db
- RQLite Cluster: Single node (port 4001/4002)

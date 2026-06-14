# Emergency Command Big Data Platform - Port Usage

## Core Service Ports

| Port  | Protocol | Service                           | Access URL                                 | Required | Description                              |
|-------|----------|-----------------------------------|--------------------------------------------|----------|------------------------------------------|
| 8000  | HTTP     | FastAPI Backend + Web Frontend    | http://localhost:8000                      | YES      | Main platform web + REST API             |
| 8000  | HTTP     | OpenAPI / Swagger UI              | http://localhost:8000/docs                 | YES      | Interactive API documentation            |
| 8000  | HTTP     | ReDoc API Docs                    | http://localhost:8000/redoc                | YES      | Alternative API documentation            |
| 8787  | HTTP     | Dask Distributed Dashboard        | http://localhost:8787                      | NO       | Dask cluster monitoring (when cluster)   |

## Docker Middleware Ports (Optional)

| Port  | Protocol | Service            | Access URL                  | Container           | Description                                  |
|-------|----------|--------------------|-----------------------------|---------------------|----------------------------------------------|
| 8088  | HTTP     | Apache Superset    | http://localhost:8088       | emergency-superset  | BI visualization dashboard (admin/admin)     |
| 6379  | TCP      | Redis              | redis://localhost:6379      | emergency-redis     | Session caching, task queue, rate limiting   |
| 8554  | TCP      | MediaMTX (RTSP)    | rtsp://localhost:8554       | emergency-mediamtx  | Live video streaming (RTSP protocol)         |
| 8888  | HTTP     | MediaMTX (HLS)     | http://localhost:8888       | emergency-mediamtx  | HLS web video playback                       |
| 8889  | HTTP     | MediaMTX (WebRTC)  | http://localhost:8889       | emergency-mediamtx  | WebRTC low-latency streaming                 |

## Port Access Notes

### Required (Main Platform)
- Port 8000: Must be free and accessible. The platform web interface, API, and all core features use this port.

### Optional Visualization
- Port 8088 (Superset): Only needed when you require additional BI dashboards.
  Default Superset credentials after `docker compose exec superset superset fab create-admin`:
  - Username: admin
  - Password: admin123 (recommended to change)

### Optional Streaming
- Port 8554 (RTSP): Used by cameras and drones to push RTSP streams.
- Port 8888 (HLS): Allows browser-based HLS video playback.
- Port 8889 (WebRTC): Ultra-low latency playback (under 500ms).

### Optional Distributed Compute
- Port 8787 (Dask): The Dask LocalCluster dashboard for monitoring distributed tasks.
  Uses Dask's built-in scheduler; automatically starts on Python service boot.

## SQLite Database Location

- File location: `backend/data/emergency.db`
- Database type: SQLite (zero-config, no additional port required)

## Iceberg Data Lake Storage

- Warehouse path: `backend/data_lake/warehouse`
- Metadata path: `backend/data_lake/metadata`
- Storage format: Apache Parquet (Snappy compression)
- Partition strategy: Year/Month/Day for incidents, Year/Month for dispatch records

## Firewall Rules (If Deployed Across Networks)

Ensure these ports are open on any intermediate firewalls:

```
Inbound rules (platform users):
  TCP 8000   -> Web UI and API (required)
  TCP 8088   -> Apache Superset BI dashboards (optional)
  TCP 8888   -> HLS video streams (optional)

Inbound rules (devices/vehicles):
  TCP 8554   -> RTSP video streams from cameras (optional)
  TCP 6379   -> Redis task queue (internal only)

Internal (within host):
  TCP 8787   -> Dask dashboard (localhost-only by default)
  SQLite      -> File I/O, no networking required
```

## Default System Accounts (Web Login)

| Username    | Password   | Role              | Department         |
|-------------|------------|-------------------|--------------------|
| admin       | admin123   | Administrator     | Command Center     |
| commander   | cmd123     | Commander         | Command Center     |
| operator1   | op123      | Dispatcher        | Dispatch Office    |
| fire_chief  | fire123    | Department Head   | Fire Bureau        |
| police_chief| police123  | Department Head   | Police Department  |

## Changing Ports

### To modify the main platform port (8000):

1. Windows: Edit `start.bat`, change the `PORT` variable near the top.
2. Linux/Mac: Edit `start.sh`, change the `PORT` variable.
3. Update the port list document to reflect the change.

### To modify Docker middleware ports:

Edit `docker-compose.yml` and change the left side of the port mapping.
Example: Change `8088:8088` to `9000:8088` to expose Superset on port 9000.

# Port List

## System Services and Ports

| Service         | Port  | Description                                       | Access URL                          |
|-----------------|-------|---------------------------------------------------|-------------------------------------|
| Backend API     | 8080  | Spring Boot REST API server                       | http://localhost:8080/api           |
| Frontend Web    | 3000  | Vue3 admin dashboard (dev server)                 | http://localhost:3000               |
| Mini App (H5)   | 10086 | Taro H5 development server                        | http://localhost:10086              |
| Mini App Preview | 50940 | Mobile preview WebSocket server (random)         | ws://localhost:50940                |

## Docker Deployment Ports

When using docker-compose:

| Service         | Host Port | Container Port | Description                      |
|-----------------|-----------|----------------|----------------------------------|
| Backend API     | 8080      | 8080           | Spring Boot REST API             |
| Frontend Web    | 3000      | 80             | Nginx + Vue3 static files        |
| Mini App (H5)   | 3001      | 80             | Nginx + Taro H5 static files     |

## Database

- SQLite database file: `data/health.db`
- No network port required (file-based embedded database)

## Notes

1. All services use HTTP, not HTTPS in development mode
2. Frontend dev server proxies `/api` requests to backend port 8080
3. Mini app preview port may vary (auto-assigned)
4. Ensure no other services are using these ports before starting

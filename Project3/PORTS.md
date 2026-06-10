# Port List

## Development Mode (Local)

| Port | Service | Description |
|------|---------|-------------|
| 3000 | Frontend | React development server (Vite) |
| 5000 | Backend  | Node.js Express API server |

## Docker Mode

| Port | Service | Description |
|------|---------|-------------|
| 3000 | Frontend | Nginx serving React build |
| 5000 | Backend  | Node.js Express API server |

## Database

- SQLite database file: `backend/database.sqlite`
- No separate port required (file-based database)

## File Uploads

- Upload directory: `backend/uploads/`
- Access via: `http://localhost:5000/uploads/`

## API Endpoints

Base URL: `http://localhost:5000/api`

- `/api/auth/*` - Authentication (login, register, profile)
- `/api/fosters/*` - Foster families listing and details
- `/api/pets/*` - Pet management
- `/api/requests/*` - Foster requests
- `/api/contracts/*` - Contracts and deposits
- `/api/daily-updates/*` - Daily photo/video updates
- `/api/reviews/*` - Reviews and ratings
- `/api/upload/*` - File upload

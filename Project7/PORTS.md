============================================
Digital Twin Port System - Port List
============================================

Service                  Port      Protocol   Description
----------------------------------------------------------------
Backend API Server       3000      HTTP       NestJS REST API
WebSocket Gateway        3000      WS         Socket.IO real-time data sync
Frontend Dev Server      5173      HTTP       Vue 3 + Vite dev server
Frontend Preview         5173      HTTP       Production build preview

Redis Cluster Node 1     6379      TCP        Redis Cluster primary node
Redis Cluster Node 2     6380      TCP        Redis Cluster replica node
Redis Cluster Node 3     6381      TCP        Redis Cluster replica node

============================================
API Endpoints (all under http://localhost:3000/api)
============================================

Ships (船舶管理)
  GET    /ships                  Get all ships
  GET    /ships/stats            Get ship statistics
  GET    /ships/:id              Get ship detail
  POST   /ships                  Create ship
  PUT    /ships/:id              Update ship
  DELETE /ships/:id              Delete ship
  POST   /ships/:id/status       Update ship status

Containers (集装箱管理)
  GET    /containers             Get all containers
  GET    /containers/stats       Get container statistics
  GET    /containers/:id         Get container detail
  GET    /containers/code/:code  Find container by code
  POST   /containers             Create container
  PUT    /containers/:id         Update container
  DELETE /containers/:id         Delete container
  POST   /containers/:id/move    Move container position

Cranes (龙门吊管理)
  GET    /cranes                 Get all cranes
  GET    /cranes/stats           Get crane statistics
  GET    /cranes/:id             Get crane detail
  POST   /cranes                 Create crane
  PUT    /cranes/:id             Update crane
  DELETE /cranes/:id             Delete crane
  POST   /cranes/:id/status      Update crane status
  POST   /cranes/:id/move        Move crane position

Operations (作业指令)
  GET    /operations             Get all operations
  GET    /operations/stats       Get operation statistics
  GET    /operations/:id         Get operation detail
  POST   /operations             Create operation
  PUT    /operations/:id         Update operation
  DELETE /operations/:id         Delete operation
  POST   /operations/:id/status  Update operation status
  POST   /operations/:id/progress Update operation progress

Congestion (拥堵预警)
  GET    /congestion             Get congestion records
  GET    /congestion/latest      Get latest congestion status
  GET    /congestion/history     Get congestion history
  GET    /congestion/predictions Get congestion predictions
  POST   /congestion             Create congestion record

============================================
WebSocket Events (ws://localhost:3000)
============================================

Client -> Server:
  cursor:move         Broadcast user cursor position
  object:select       Broadcast object selection
  view:change         Broadcast viewport change
  operation:create    Create new operation
  operation:update    Update existing operation
  chat:message        Send chat message

Server -> Client:
  session:init        Session initialization
  user:joined         User joined notification
  user:left           User left notification
  cursor:update       Remote cursor position
  object:selected     Remote object selection
  view:changed        Remote viewport change
  ship:update         Ship position/status update
  container:update    Container position/status update
  crane:update        Crane position/status update
  operation:update    Operation status update
  operation:created   New operation created
  port:update         General port data update
  congestion:alert    Congestion alert
  statistics:update   Live statistics
  chat:new            New chat message

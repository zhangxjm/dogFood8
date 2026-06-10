import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RedisService } from '../redis/redis.service';
import { v4 as uuidv4 } from 'uuid';

const USER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
];

@WebSocketGateway({
  cors: { origin: '*' },
  transports: ['websocket', 'polling'],
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, any>();

  constructor(private readonly redisService: RedisService) {}

  async handleConnection(client: Socket) {
    const userName = (client.handshake.query.userName as string) || `用户${Math.floor(Math.random() * 9000 + 1000)}`;
    const role = (client.handshake.query.role as string) || 'viewer';
    const color = USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
    const sessionId = uuidv4();

    const user = {
      sessionId,
      userId: uuidv4(),
      userName,
      role,
      color,
      socketId: client.id,
      connectedAt: new Date().toISOString(),
      lastHeartbeat: new Date().toISOString(),
      cursorX: 0,
      cursorY: 0,
      cursorZ: 0,
      currentView: 'overview',
      selectedObject: '',
      lastAction: 'connected',
    };

    this.connectedUsers.set(client.id, user);
    await this.redisService.hset('port:active_users', client.id, JSON.stringify(user));
    await this.redisService.sadd('port:sessions', sessionId);

    client.emit('session:init', { sessionId, user, userList: this.getUserList() });
    this.server.emit('user:joined', { user, userList: this.getUserList() });
    console.log(`[Socket] User connected: ${userName} (${client.id})`);
  }

  async handleDisconnect(client: Socket) {
    const user = this.connectedUsers.get(client.id);
    if (user) {
      this.connectedUsers.delete(client.id);
      await this.redisService.hdel('port:active_users', client.id);
      this.server.emit('user:left', { user, userList: this.getUserList() });
      console.log(`[Socket] User disconnected: ${user.userName} (${client.id})`);
    }
  }

  private getUserList() {
    return Array.from(this.connectedUsers.values());
  }

  @SubscribeMessage('cursor:move')
  async handleCursorMove(@ConnectedSocket() client: Socket, @MessageBody() data: { x: number; y: number; z: number }) {
    const user = this.connectedUsers.get(client.id);
    if (!user) return;
    user.cursorX = data.x;
    user.cursorY = data.y;
    user.cursorZ = data.z;
    user.lastHeartbeat = new Date().toISOString();
    client.broadcast.emit('cursor:update', { socketId: client.id, ...data });
  }

  @SubscribeMessage('object:select')
  async handleObjectSelect(@ConnectedSocket() client: Socket, @MessageBody() data: { objectId: string; objectType: string }) {
    const user = this.connectedUsers.get(client.id);
    if (!user) return;
    user.selectedObject = data.objectId;
    user.lastAction = `select:${data.objectType}:${data.objectId}`;
    user.lastHeartbeat = new Date().toISOString();
    this.server.emit('object:selected', { socketId: client.id, userName: user.userName, ...data });
  }

  @SubscribeMessage('view:change')
  async handleViewChange(@ConnectedSocket() client: Socket, @MessageBody() data: { view: string }) {
    const user = this.connectedUsers.get(client.id);
    if (!user) return;
    user.currentView = data.view;
    user.lastHeartbeat = new Date().toISOString();
    this.server.emit('view:changed', { socketId: client.id, userName: user.userName, ...data });
  }

  @SubscribeMessage('operation:create')
  async handleOperationCreate(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const user = this.connectedUsers.get(client.id);
    data.assignedUser = user?.userName || 'system';
    data.createdBy = user?.userId;
    this.server.emit('operation:created', { ...data, createdBy: user?.userName });
    console.log(`[Socket] Operation created: ${data.name || data.id}`);
  }

  @SubscribeMessage('operation:update')
  async handleOperationUpdate(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    this.server.emit('operation:updated', data);
  }

  @SubscribeMessage('chat:message')
  async handleChatMessage(@ConnectedSocket() client: Socket, @MessageBody() data: { message: string }) {
    const user = this.connectedUsers.get(client.id);
    if (!user) return;
    this.server.emit('chat:new', {
      socketId: client.id,
      userName: user.userName,
      color: user.color,
      role: user.role,
      message: data.message,
      timestamp: new Date().toISOString(),
    });
  }

  broadcastPortUpdate(data: any) {
    this.server.emit('port:update', data);
  }

  broadcastShipUpdate(data: any) {
    this.server.emit('ship:update', data);
  }

  broadcastContainerUpdate(data: any) {
    this.server.emit('container:update', data);
  }

  broadcastCraneUpdate(data: any) {
    this.server.emit('crane:update', data);
  }

  broadcastOperationUpdate(data: any) {
    this.server.emit('operation:update', data);
  }

  broadcastCongestionAlert(data: any) {
    this.server.emit('congestion:alert', data);
  }

  broadcastStatistics(data: any) {
    this.server.emit('statistics:update', data);
  }
}

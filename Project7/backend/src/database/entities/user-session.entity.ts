export type UserRole = 'admin' | 'operator' | 'dispatcher' | 'viewer';

export interface UserSession {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  role: UserRole;
  currentView: string;
  cursorX: number;
  cursorY: number;
  cursorZ: number;
  color: string;
  lastAction: string;
  selectedObject: string;
  connectedAt: string;
  lastHeartbeat: string;
  createdAt?: string;
  updatedAt?: string;
}

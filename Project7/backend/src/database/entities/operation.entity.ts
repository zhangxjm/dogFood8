export type OperationStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
export type OperationType = 'load' | 'unload' | 'move' | 'dock' | 'undock' | 'inspect';
export type OperationPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Operation {
  id: string;
  name: string;
  type: OperationType;
  status: OperationStatus;
  priority: OperationPriority;
  targetType: string;
  targetId: string;
  craneId: string;
  shipId: string;
  containerId: string;
  fromX: number;
  fromY: number;
  fromZ: number;
  toX: number;
  toY: number;
  toZ: number;
  assignedUser: string;
  description: string;
  notes: string;
  progress: number;
  startTime: string;
  endTime: string;
  estimatedDuration: number;
  createdAt?: string;
  updatedAt?: string;
}

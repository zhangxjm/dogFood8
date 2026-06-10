export type CraneStatus = 'idle' | 'loading' | 'unloading' | 'moving' | 'maintenance';
export type CraneType = 'quay' | 'yard' | 'rubber';

export interface Crane {
  id: string;
  name: string;
  type: CraneType;
  status: CraneStatus;
  x: number;
  y: number;
  z: number;
  rotation: number;
  trolleyX: number;
  liftHeight: number;
  currentContainerId: string;
  targetContainerId: string;
  targetX: number;
  targetZ: number;
  efficiency: number;
  totalMoves: number;
  operatorName: string;
  lastMaintenance: string;
  createdAt?: string;
  updatedAt?: string;
}

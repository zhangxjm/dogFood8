export type ShipStatus = 'approaching' | 'docked' | 'loading' | 'unloading' | 'departing' | 'anchored';

export interface Ship {
  id: string;
  name: string;
  imoNumber: string;
  length: number;
  capacity: number;
  containersOnBoard: number;
  x: number;
  y: number;
  z: number;
  rotation: number;
  destination: string;
  status: ShipStatus;
  targetBerth: number;
  speed: number;
  flag: string;
  agent: string;
  eta: string;
  etd: string;
  createdAt?: string;
  updatedAt?: string;
}

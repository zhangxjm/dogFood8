export type ContainerStatus = 'stacked' | 'loading' | 'unloading' | 'moving' | 'transit' | 'onboard' | 'empty';
export type ContainerSize = '20ft' | '40ft' | '40hc';

export interface Container {
  id: string;
  code: string;
  size: ContainerSize;
  content: string;
  weight: number;
  status: ContainerStatus;
  x: number;
  y: number;
  z: number;
  stackYard: string;
  bay: number;
  row: number;
  tier: number;
  fromPort: string;
  toPort: string;
  carrier: string;
  owner: string;
  customsStatus: string;
  currentShipId: string;
  targetCraneId: string;
  createdAt?: string;
  updatedAt?: string;
}

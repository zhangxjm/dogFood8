export type CongestionLevel = 'low' | 'medium' | 'high' | 'critical';

export interface CongestionRecord {
  id: string;
  location: string;
  level: CongestionLevel;
  score: number;
  waitingShips: number;
  activeCranes: number;
  pendingOperations: number;
  stackedContainers: number;
  averageWaitTime: number;
  prediction: string;
  suggestions: string;
  timestamp: string;
  createdAt?: string;
}

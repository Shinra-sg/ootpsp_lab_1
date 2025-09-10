export type OrderStatus = 'created' | 'cooking' | 'ready' | 'picked';

export interface OrderTicket {
  id: number;
  status: OrderStatus;
  createdAt: number;
  startedAt?: number;
  readyAt?: number;
  pickedAt?: number;
}

export interface SimSettings {
  customerIntervalMs: number;
  cookIntervalMs: number;
  serveIntervalMs: number;
}

export interface QueuesSnapshot {
  orderLine: number; // number of customers waiting to place order
  kitchenQueue: number[]; // ticket ids waiting in kitchen
  pickupQueue: number[]; // ticket ids waiting for pickup
  currentTakingId?: number;
  currentCookingId?: number;
  currentServingId?: number;
}

export interface MetricsSnapshot {
  totalCreated: number;
  totalReady: number;
  totalPicked: number;
  avgLeadTimeMs: number; // created -> picked
  wip: number; // in system
}

export interface SimulationState {
  settings: SimSettings;
  queues: QueuesSnapshot;
  metrics: MetricsSnapshot;
  running: boolean;
}

export type WorkerCommand = 
  | { type: 'START'; payload: SimSettings }
  | { type: 'STOP' }
  | { type: 'RESET' }
  | { type: 'SNAPSHOT_REQUEST' };

export type WorkerEvent =
  | { type: 'SNAPSHOT'; payload: SimulationState }
  | { type: 'LOG'; payload: string };



import type { SimSettings, WorkerCommand, WorkerEvent, SimulationState } from './types';

export class SimController {
  private worker: Worker;
  private listeners: Array<(s: SimulationState) => void> = [];
  private logListeners: Array<(line: string) => void> = [];

  constructor() {
    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    this.worker.addEventListener('message', (e: MessageEvent<WorkerEvent>) => {
      const msg = e.data;
      if (msg.type === 'SNAPSHOT') this.listeners.forEach(l => l(msg.payload));
      if (msg.type === 'LOG') this.logListeners.forEach(l => l(msg.payload));
    });
  }

  start(settings: SimSettings) {
    const cmd: WorkerCommand = { type: 'START', payload: settings };
    this.worker.postMessage(cmd);
  }

  stop() {
    const cmd: WorkerCommand = { type: 'STOP' };
    this.worker.postMessage(cmd);
  }

  reset() {
    const cmd: WorkerCommand = { type: 'RESET' };
    this.worker.postMessage(cmd);
  }

  onSnapshot(fn: (s: SimulationState) => void) {
    this.listeners.push(fn);
  }

  onLog(fn: (line: string) => void) {
    this.logListeners.push(fn);
  }
}

export * from './types';



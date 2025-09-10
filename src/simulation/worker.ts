/// <reference lib="webworker" />
import type { OrderTicket, SimSettings, SimulationState, WorkerCommand, WorkerEvent } from './types';

const ctx: DedicatedWorkerGlobalScope = self as unknown as DedicatedWorkerGlobalScope;

let nextId = 1;
let settings: SimSettings = { customerIntervalMs: 1000, cookIntervalMs: 1500, serveIntervalMs: 1000 };
let running = false;

// queues
const orderLine: number[] = []; // only counts customers
const kitchenQueue: OrderTicket[] = [];
const pickupQueue: OrderTicket[] = [];

// timers
let customerTimer: number | undefined;
let cookTimer: number | undefined;
let serveTimer: number | undefined;
let updateTimer: number | undefined;

// metrics
let totalCreated = 0;
let totalReady = 0;
let totalPicked = 0;
let sumLeadTime = 0; // ms

function log(message: string) {
  const evt: WorkerEvent = { type: 'LOG', payload: `[${new Date().toISOString()}] ${message}` };
  ctx.postMessage(evt);
}

function schedule() {
  clearTimers();
  if (!running) return;
  customerTimer = setIntervalTick(customerTick, settings.customerIntervalMs);
  cookTimer = setIntervalTick(cookTick, settings.cookIntervalMs);
  serveTimer = setIntervalTick(serveTick, settings.serveIntervalMs);
  
  // Add real-time updates every 100ms
  updateTimer = setIntervalTick(() => {
    if (running) {
      ctx.postMessage({ type: 'SNAPSHOT', payload: snapshot() } as WorkerEvent);
    }
  }, 100);
}

function clearTimers() {
  if (customerTimer) clearInterval(customerTimer);
  if (cookTimer) clearInterval(cookTimer);
  if (serveTimer) clearInterval(serveTimer);
  if (updateTimer) clearInterval(updateTimer);
  customerTimer = cookTimer = serveTimer = updateTimer = undefined;
}

function customerTick() {
  // create order and enqueue to kitchen
  const id = nextId++;
  const ticket: OrderTicket = { id, status: 'created', createdAt: Date.now() };
  orderLine.push(id);
  kitchenQueue.push(ticket);
  totalCreated++;
  log(`Клиент пришёл, заказ #${id} создан`);
}

function cookTick() {
  // Find first order that's not cooking yet
  const ticket = kitchenQueue.find(t => t.status === 'created');
  if (!ticket) return;
  
  ticket.status = 'cooking';
  ticket.startedAt = Date.now();
  log(`Заказ #${ticket.id} начал готовиться`);
  
  // Simulate cooking time
  setTimeout(() => {
    ticket.status = 'ready';
    ticket.readyAt = Date.now();
    // Remove from kitchen queue and add to pickup queue
    const index = kitchenQueue.indexOf(ticket);
    if (index > -1) kitchenQueue.splice(index, 1);
    pickupQueue.push(ticket);
    totalReady++;
    log(`Заказ #${ticket.id} готов к выдаче`);
  }, settings.cookIntervalMs);
}

function serveTick() {
  const ticket = pickupQueue.shift();
  if (!ticket) return;
  ticket.status = 'picked';
  ticket.pickedAt = Date.now();
  // customer leaves line
  const idx = orderLine.indexOf(ticket.id);
  if (idx >= 0) orderLine.splice(idx, 1);
  totalPicked++;
  if (ticket.pickedAt && ticket.createdAt) sumLeadTime += ticket.pickedAt - ticket.createdAt;
  log(`Заказ #${ticket.id} выдан клиенту`);
}

function snapshot(): SimulationState {
  const avgLeadTimeMs = totalPicked ? Math.round(sumLeadTime / totalPicked) : 0;
  
  // Find currently cooking order (status: 'cooking')
  const currentlyCooking = kitchenQueue.find(t => t.status === 'cooking');
  const currentCookingId = currentlyCooking?.id;
  
  // Separate created and cooking orders for display
  const createdOrders = kitchenQueue.filter(t => t.status === 'created').map(t => t.id);
  const cookingOrders = kitchenQueue.filter(t => t.status === 'cooking').map(t => t.id);
  const allKitchenOrders = [...createdOrders, ...cookingOrders];
  
  return {
    settings,
    running,
    queues: {
      orderLine: orderLine.length,
      kitchenQueue: allKitchenOrders,
      pickupQueue: pickupQueue.map(t => t.id),
      currentTakingId: undefined,
      currentCookingId,
      currentServingId: pickupQueue[0]?.id,
    },
    metrics: {
      totalCreated,
      totalReady,
      totalPicked,
      avgLeadTimeMs,
      wip: totalCreated - totalPicked,
    },
  };
}

function resetSimulation() {
  running = false;
  clearTimers();
  
  // Clear all queues and reset counters
  orderLine.length = 0;
  kitchenQueue.length = 0;
  pickupQueue.length = 0;
  
  nextId = 1;
  totalCreated = 0;
  totalReady = 0;
  totalPicked = 0;
  sumLeadTime = 0;
  
  log('Симуляция сброшена');
}

function handleMessage(e: MessageEvent<WorkerCommand>) {
  const msg = e.data;
  if (msg.type === 'START') {
    settings = msg.payload;
    running = true;
    schedule();
    ctx.postMessage({ type: 'SNAPSHOT', payload: snapshot() } as WorkerEvent);
    return;
  }
  if (msg.type === 'STOP') {
    running = false;
    clearTimers();
    ctx.postMessage({ type: 'SNAPSHOT', payload: snapshot() } as WorkerEvent);
    return;
  }
  if (msg.type === 'RESET') {
    resetSimulation();
    ctx.postMessage({ type: 'SNAPSHOT', payload: snapshot() } as WorkerEvent);
    return;
  }
  if (msg.type === 'SNAPSHOT_REQUEST') {
    ctx.postMessage({ type: 'SNAPSHOT', payload: snapshot() } as WorkerEvent);
  }
}

ctx.addEventListener('message', handleMessage);

// helper: use setInterval in worker with number typing
function setIntervalTick(fn: () => void, ms: number): number {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (setInterval(fn, ms) as any) as number;
}



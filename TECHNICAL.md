# 🔧 Техническая документация

## Архитектура системы

### Общая схема

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React UI      │    │   Web Worker     │    │   LocalStorage  │
│                 │    │                  │    │                 │
│ • App.tsx       │◄──►│ • worker.ts      │    │ • Настройки     │
│ • Компоненты    │    │ • Симуляция      │    │ • Состояние     │
│ • Состояние     │    │ • Таймеры        │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Компоненты

#### 1. React UI Layer (`App.tsx`)

**Ответственность:**
- Отображение интерфейса пользователя
- Управление состоянием UI
- Валидация пользовательского ввода
- Обработка событий пользователя

**Ключевые функции:**
- `validateIntervals()` - валидация параметров
- `start()`, `stop()`, `reset()` - управление симуляцией
- `resetToDefaults()` - сброс к значениям по умолчанию

#### 2. Web Worker (`worker.ts`)

**Ответственность:**
- Выполнение симуляции в отдельном потоке
- Управление таймерами и очередями
- Вычисление метрик
- Генерация событий

**Ключевые функции:**
- `customerTick()` - создание новых заказов
- `cookTick()` - обработка готовки
- `serveTick()` - выдача заказов
- `snapshot()` - создание снимка состояния

#### 3. Контроллер (`index.ts`)

**Ответственность:**
- Связь между UI и Web Worker
- Управление подписками на события
- Абстракция работы с воркером

**Ключевые функции:**
- `start()`, `stop()`, `reset()` - команды воркеру
- `onSnapshot()`, `onLog()` - подписки на события

## Типы данных

### OrderTicket

```typescript
interface OrderTicket {
  id: number;           // Уникальный идентификатор
  status: OrderStatus;  // Текущий статус
  createdAt: number;    // Время создания
  startedAt?: number;   // Время начала готовки
  readyAt?: number;     // Время готовности
  pickedAt?: number;    // Время выдачи
}
```

### SimulationState

```typescript
interface SimulationState {
  settings: SimSettings;      // Параметры симуляции
  running: boolean;           // Статус выполнения
  queues: QueuesSnapshot;     // Состояние очередей
  metrics: MetricsSnapshot;   // Метрики производительности
}
```

## Алгоритмы

### 1. Симуляция прихода клиентов

```typescript
function customerTick() {
  // 1. Создать новый заказ
  const ticket = createOrder();
  
  // 2. Добавить в очередь заказов
  orderLine.push(ticket.id);
  kitchenQueue.push(ticket);
  
  // 3. Обновить метрики
  totalCreated++;
  
  // 4. Запланировать следующий тик
  scheduleNextCustomerTick();
}
```

### 2. Симуляция готовки

```typescript
function cookTick() {
  // 1. Найти заказ для готовки
  const ticket = findNextOrder();
  
  // 2. Изменить статус на "готовится"
  ticket.status = 'cooking';
  
  // 3. Запланировать завершение готовки
  setTimeout(() => {
    completeCooking(ticket);
  }, cookInterval);
}
```

### 3. Симуляция выдачи

```typescript
function serveTick() {
  // 1. Взять готовый заказ
  const ticket = pickupQueue.shift();
  
  // 2. Обновить статус
  ticket.status = 'picked';
  
  // 3. Удалить из очереди клиентов
  removeFromOrderLine(ticket.id);
  
  // 4. Обновить метрики
  updateMetrics(ticket);
}
```

## Производительность

### Оптимизации

1. **Web Worker изоляция**
   - Симуляция не блокирует UI
   - Параллельная обработка событий

2. **Эффективный рендеринг**
   - React.memo для компонентов
   - Минимальные перерендеры
   - Виртуализация длинных списков

3. **Управление памятью**
   - Ограничение размера логов (200 записей)
   - Очистка завершенных заказов
   - Правильная очистка таймеров

### Метрики производительности

- **Время отклика UI**: < 16мс (60 FPS)
- **Использование памяти**: < 50MB
- **Размер бандла**: < 500KB
- **Время загрузки**: < 3 сек

## Безопасность

### Валидация входных данных

```typescript
function validateIntervals() {
  const errors = [];
  
  // Проверка диапазонов
  if (customer < 100 || customer > 30000) {
    errors.push('Invalid customer interval');
  }
  
  // Проверка типов
  if (!Number.isInteger(customer)) {
    errors.push('Customer interval must be integer');
  }
  
  return errors;
}
```

### Защита от XSS

- Экранирование пользовательского ввода
- Использование textContent вместо innerHTML
- CSP заголовки

## Тестирование

### Unit тесты

```typescript
describe('Simulation Logic', () => {
  test('should create order correctly', () => {
    const order = createOrder();
    expect(order.id).toBeGreaterThan(0);
    expect(order.status).toBe('created');
  });
  
  test('should validate intervals', () => {
    expect(validateIntervals(1000, 1500, 1000)).toEqual([]);
    expect(validateIntervals(50, 1500, 1000)).toContain('Invalid interval');
  });
});
```

### Integration тесты

```typescript
describe('Worker Communication', () => {
  test('should receive snapshots', async () => {
    const controller = new SimController();
    const snapshot = await controller.getSnapshot();
    expect(snapshot).toBeDefined();
  });
});
```

## Мониторинг

### Логирование

```typescript
function log(message: string) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}`;
  
  // Отправка в UI
  postMessage({ type: 'LOG', payload: logEntry });
  
  // Сохранение в памяти (ограничено)
  logs.push(logEntry);
  if (logs.length > MAX_LOGS) {
    logs.shift();
  }
}
```

### Метрики

- Количество созданных заказов
- Среднее время обработки
- Использование памяти
- Частота обновлений UI

## Расширяемость

### Добавление новых типов заказов

```typescript
interface OrderType {
  name: string;
  cookTime: number;
  priority: number;
}

const ORDER_TYPES = {
  BURGER: { name: 'Burger', cookTime: 2000, priority: 1 },
  FRIES: { name: 'Fries', cookTime: 1000, priority: 2 }
};
```

### Добавление новых метрик

```typescript
interface ExtendedMetrics extends MetricsSnapshot {
  avgWaitTime: number;
  peakQueueLength: number;
  utilizationRate: number;
}
```

## Отладка

### Инструменты разработчика

1. **React DevTools** - инспекция компонентов
2. **Chrome DevTools** - профилирование производительности
3. **Web Worker DevTools** - отладка воркера

### Логирование

```typescript
// Включение детального логирования
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  console.log('Simulation state:', state);
  console.log('Worker messages:', messages);
}
```

## Совместимость

### Браузеры

- Chrome 90+ ✅
- Firefox 88+ ✅
- Safari 14+ ✅
- Edge 90+ ✅

### Полифиллы

- Web Workers (встроенная поддержка)
- ES6 Modules (встроенная поддержка)
- LocalStorage (встроенная поддержка)

## Развертывание

### Требования к серверу

- Node.js 20.15+
- 512MB RAM (минимум)
- 1GB дискового пространства
- HTTPS (рекомендуется)

### Переменные окружения

```env
NODE_ENV=production
VITE_APP_TITLE=Fast Food Simulator
VITE_APP_VERSION=1.0.0
```

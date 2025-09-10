# 🤝 Руководство по контрибьюции

Спасибо за интерес к проекту Fast Food Simulator! Мы приветствуем любые вклады в развитие проекта.

## 🚀 Как начать

### 1. Форк репозитория

1. Нажмите кнопку "Fork" в правом верхнем углу
2. Клонируйте ваш форк локально:

```bash
git clone https://github.com/your-username/fast-food-sim.git
cd fast-food-sim
```

### 2. Настройка окружения

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Проверка кода линтером
npm run lint
```

### 3. Создание ветки

```bash
# Создание новой ветки для фичи
git checkout -b feature/your-feature-name

# Или для багфикса
git checkout -b fix/your-bug-description
```

## 📝 Процесс разработки

### 1. Внесение изменений

- Следуйте существующему стилю кода
- Добавляйте комментарии для сложной логики
- Обновляйте документацию при необходимости
- Пишите тесты для новых функций

### 2. Коммиты

Используйте понятные сообщения коммитов:

```bash
# Хорошо
git commit -m "feat: add new order type support"
git commit -m "fix: resolve memory leak in worker"
git commit -m "docs: update README with new features"

# Плохо
git commit -m "fix stuff"
git commit -m "update"
```

### 3. Тестирование

```bash
# Запуск тестов
npm test

# Проверка типов
npm run type-check

# Линтинг
npm run lint
```

## 🎯 Типы вкладов

### 🐛 Исправление багов

1. Создайте issue с описанием бага
2. Укажите шаги для воспроизведения
3. Опишите ожидаемое поведение
4. Создайте PR с исправлением

### ✨ Новые функции

1. Обсудите идею в issue
2. Получите одобрение от мейнтейнеров
3. Реализуйте функцию
4. Добавьте тесты и документацию

### 📚 Улучшение документации

- Исправление опечаток
- Добавление примеров
- Улучшение структуры
- Перевод на другие языки

### 🎨 Улучшение UI/UX

- Новые анимации
- Улучшение доступности
- Адаптивный дизайн
- Оптимизация производительности

## 📋 Чек-лист для PR

### Перед отправкой PR

- [ ] Код соответствует стилю проекта
- [ ] Все тесты проходят
- [ ] Линтер не выдает ошибок
- [ ] Добавлены тесты для новой функциональности
- [ ] Обновлена документация
- [ ] Коммиты имеют понятные сообщения
- [ ] PR имеет описание изменений

### Структура PR

```markdown
## Описание
Краткое описание изменений

## Тип изменений
- [ ] Багфикс
- [ ] Новая функция
- [ ] Рефакторинг
- [ ] Документация
- [ ] Тесты

## Как тестировать
1. Шаг 1
2. Шаг 2
3. Ожидаемый результат

## Скриншоты (если применимо)
[Добавьте скриншоты UI изменений]

## Дополнительные заметки
Любая дополнительная информация
```

## 🏗 Архитектура проекта

### Структура файлов

```
src/
├── simulation/          # Логика симуляции
│   ├── types.ts        # Типы данных
│   ├── worker.ts       # Web Worker
│   └── index.ts        # Контроллер
├── App.tsx             # Главный компонент
├── App.css             # Стили
└── main.tsx            # Точка входа
```

### Принципы

- **Разделение ответственности** - каждый модуль имеет четкую роль
- **Типизация** - используйте TypeScript для безопасности типов
- **Производительность** - оптимизируйте рендеринг и память
- **Доступность** - следуйте принципам a11y

## 🧪 Тестирование

### Unit тесты

```typescript
// Пример теста
describe('Order Creation', () => {
  test('should create order with correct properties', () => {
    const order = createOrder();
    expect(order.id).toBeGreaterThan(0);
    expect(order.status).toBe('created');
    expect(order.createdAt).toBeCloseTo(Date.now(), -2);
  });
});
```

### Integration тесты

```typescript
// Пример интеграционного теста
describe('Worker Communication', () => {
  test('should receive snapshots from worker', async () => {
    const controller = new SimController();
    const snapshot = await controller.getSnapshot();
    expect(snapshot).toBeDefined();
    expect(snapshot.running).toBe(false);
  });
});
```

## 📏 Стандарты кода

### TypeScript

```typescript
// Используйте строгую типизацию
interface OrderTicket {
  id: number;
  status: OrderStatus;
  createdAt: number;
}

// Избегайте any
const processOrder = (order: OrderTicket): void => {
  // implementation
};
```

### React

```typescript
// Используйте функциональные компоненты
const OrderList: React.FC<{ orders: OrderTicket[] }> = ({ orders }) => {
  return (
    <div>
      {orders.map(order => (
        <OrderItem key={order.id} order={order} />
      ))}
    </div>
  );
};

// Используйте хуки
const useSimulation = () => {
  const [state, setState] = useState<SimulationState | null>(null);
  // implementation
  return { state, start, stop, reset };
};
```

### CSS

```css
/* Используйте CSS переменные */
:root {
  --primary-color: #1976d2;
  --secondary-color: #42a5f5;
  --border-radius: 8px;
}

/* Используйте семантические классы */
.order-card {
  border: 1px solid var(--primary-color);
  border-radius: var(--border-radius);
}
```

## 🐛 Сообщение о багах

### Шаблон для багов

```markdown
**Описание бага**
Краткое описание проблемы

**Шаги для воспроизведения**
1. Перейти к '...'
2. Нажать на '...'
3. Прокрутить до '...'
4. Увидеть ошибку

**Ожидаемое поведение**
Что должно происходить

**Скриншоты**
Если применимо, добавьте скриншоты

**Окружение:**
- ОС: [например, Windows 10]
- Браузер: [например, Chrome 90]
- Версия: [например, 1.0.0]

**Дополнительный контекст**
Любая дополнительная информация
```

## 💡 Предложения улучшений

### Шаблон для предложений

```markdown
**Описание функции**
Краткое описание предлагаемой функции

**Проблема, которую решает**
Какая проблема решается этой функцией

**Предлагаемое решение**
Детальное описание решения

**Альтернативы**
Другие варианты решения

**Дополнительный контекст**
Любая дополнительная информация
```

## 📞 Получение помощи

### Каналы связи

- **GitHub Issues** - для багов и предложений
- **Discussions** - для общих вопросов
- **Email** - для приватных вопросов

### Полезные ресурсы

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)

## 🏆 Признание контрибьюторов

Все контрибьюторы будут добавлены в список участников проекта. Мы ценим каждый вклад!

## 📄 Лицензия

Проект распространяется под лицензией MIT. Участвуя в проекте, вы соглашаетесь с условиями лицензии.

---

Спасибо за ваш вклад в развитие Fast Food Simulator! 🚀

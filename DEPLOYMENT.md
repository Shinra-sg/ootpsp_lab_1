# 🚀 Инструкции по развертыванию

## Локальное развертывание

### 1. Клонирование и установка

```bash
# Клонирование репозитория
git clone <repository-url>
cd fast-food-sim

# Установка зависимостей
npm install
```

### 2. Запуск в режиме разработки

```bash
# Запуск dev-сервера (обычно на http://localhost:5173)
npm run dev
```

### 3. Сборка для продакшена

```bash
# Создание production сборки
npm run build

# Предварительный просмотр сборки
npm run preview
```

## Развертывание на Vercel

### 1. Подготовка

```bash
# Убедитесь что проект собирается
npm run build
```

### 2. Развертывание

1. Зайдите на [vercel.com](https://vercel.com)
2. Подключите GitHub репозиторий
3. Vercel автоматически определит настройки Vite
4. Нажмите "Deploy"

### 3. Настройки Vercel

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

## Развертывание на Netlify

### 1. Подготовка

```bash
# Создайте файл _redirects в public/
echo "/*    /index.html   200" > public/_redirects
```

### 2. Развертывание

1. Зайдите на [netlify.com](https://netlify.com)
2. Подключите GitHub репозиторий
3. Настройки сборки:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Нажмите "Deploy site"

## Развертывание на GitHub Pages

### 1. Установка gh-pages

```bash
npm install --save-dev gh-pages
```

### 2. Добавление скриптов в package.json

```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

### 3. Развертывание

```bash
# Развертывание на GitHub Pages
npm run deploy
```

## Docker развертывание

### 1. Создание Dockerfile

```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 2. Сборка и запуск

```bash
# Сборка образа
docker build -t fast-food-sim .

# Запуск контейнера
docker run -p 80:80 fast-food-sim
```

## Переменные окружения

### Для продакшена

Создайте файл `.env.production`:

```env
VITE_APP_TITLE=Fast Food Simulator
VITE_APP_VERSION=1.0.0
```

### Для разработки

Создайте файл `.env.local`:

```env
VITE_APP_DEBUG=true
VITE_APP_LOG_LEVEL=debug
```

## Проверка развертывания

### 1. Функциональные тесты

- [ ] Запуск симуляции
- [ ] Остановка симуляции  
- [ ] Сброс состояния
- [ ] Изменение параметров
- [ ] Сохранение в LocalStorage
- [ ] Обновления в реальном времени

### 2. Производительность

- [ ] Время загрузки < 3 сек
- [ ] Плавные анимации 60fps
- [ ] Отсутствие утечек памяти
- [ ] Корректная работа Web Worker

### 3. Совместимость

- [ ] Chrome 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Edge 90+

## Мониторинг

### Логи

```bash
# Просмотр логов в консоли браузера
console.log('Simulation started:', state);
```

### Метрики

- Время отклика UI
- Использование памяти
- Количество Web Worker сообщений
- Частота обновлений

## Устранение неполадок

### Проблема: Web Worker не работает

**Решение:**
- Проверьте что приложение запущено через HTTP/HTTPS
- Убедитесь что браузер поддерживает Web Workers
- Проверьте консоль на ошибки

### Проблема: Медленная работа

**Решение:**
- Уменьшите частоту обновлений (увеличьте интервал)
- Проверьте количество одновременно работающих таймеров
- Оптимизируйте рендеринг списков

### Проблема: Не сохраняются настройки

**Решение:**
- Проверьте что LocalStorage доступен
- Убедитесь что нет ошибок в консоли
- Проверьте права доступа к localStorage

## Безопасность

### Рекомендации

- Используйте HTTPS в продакшене
- Валидируйте входные данные
- Ограничьте размер логов
- Не храните чувствительные данные в LocalStorage

### CSP (Content Security Policy)

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline';">
```

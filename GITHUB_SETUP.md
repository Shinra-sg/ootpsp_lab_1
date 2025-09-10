# 🚀 Инструкции по загрузке на GitHub

## 1. Создание репозитория на GitHub

1. Перейдите на [github.com](https://github.com)
2. Нажмите кнопку **"New"** или **"+"** → **"New repository"**
3. Заполните форму:
   - **Repository name**: `fast-food-sim`
   - **Description**: `🍔 Fast Food Simulator - Interactive restaurant simulation with React + TypeScript + Web Worker`
   - **Visibility**: Public (или Private по желанию)
   - **Initialize**: НЕ ставьте галочки (у нас уже есть файлы)
4. Нажмите **"Create repository"**

## 2. Подключение локального репозитория

```bash
# Добавьте remote origin (замените YOUR_USERNAME на ваш GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/fast-food-sim.git

# Переименуйте ветку в main (современный стандарт)
git branch -M main

# Загрузите код на GitHub
git push -u origin main
```

## 3. Настройка репозитория

### 3.1. Описание репозитория

Добавьте в описание репозитория:
```
🍔 Fast Food Simulator - Interactive restaurant simulation with React + TypeScript + Web Worker. Features real-time updates, configurable parameters, metrics, and modern UI.
```

### 3.2. Топики (Topics)

Добавьте следующие топики:
- `react`
- `typescript`
- `vite`
- `web-worker`
- `simulation`
- `restaurant`
- `multithreading`
- `real-time`
- `material-design`

### 3.3. README бейдж

Добавьте в начало README.md:

```markdown
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-purple.svg)](https://vitejs.dev/)
```

## 4. Настройка GitHub Pages (опционально)

### 4.1. Включение GitHub Pages

1. Перейдите в **Settings** репозитория
2. Найдите раздел **Pages** в левом меню
3. В **Source** выберите **GitHub Actions**
4. Создайте файл `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      if: github.ref == 'refs/heads/main'
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

### 4.2. Настройка Vite для GitHub Pages

Обновите `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/fast-food-sim/', // Замените на имя вашего репозитория
})
```

## 5. Настройка Issues и Projects

### 5.1. Включение Issues

1. Перейдите в **Settings** → **General**
2. В разделе **Features** включите **Issues**

### 5.2. Создание шаблонов

Создайте файл `.github/ISSUE_TEMPLATE/bug_report.md`:

```markdown
---
name: Bug report
about: Create a report to help us improve
title: ''
labels: bug
assignees: ''
---

**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
- OS: [e.g. Windows 10]
- Browser: [e.g. Chrome 90]
- Version: [e.g. 1.0.0]

**Additional context**
Add any other context about the problem here.
```

Создайте файл `.github/ISSUE_TEMPLATE/feature_request.md`:

```markdown
---
name: Feature request
about: Suggest an idea for this project
title: ''
labels: enhancement
assignees: ''
---

**Is your feature request related to a problem? Please describe.**
A clear and concise description of what the problem is.

**Describe the solution you'd like**
A clear and concise description of what you want to happen.

**Describe alternatives you've considered**
A clear and concise description of any alternative solutions or features you've considered.

**Additional context**
Add any other context or screenshots about the feature request here.
```

## 6. Настройка Pull Request шаблона

Создайте файл `.github/pull_request_template.md`:

```markdown
## Description
Brief description of changes

## Type of change
- [ ] Bug fix
- [ ] New feature
- [ ] Refactoring
- [ ] Documentation
- [ ] Tests

## How to test
1. Step 1
2. Step 2
3. Expected result

## Screenshots (if applicable)
[Add screenshots of UI changes]

## Additional notes
Any additional information
```

## 7. Настройка лицензии

Убедитесь что файл `LICENSE` содержит правильную информацию:

```text
MIT License

Copyright (c) 2024 [YOUR_NAME]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 8. Финальная проверка

### 8.1. Проверка файлов

Убедитесь что все файлы загружены:

```bash
git status
git log --oneline
```

### 8.2. Проверка на GitHub

1. Перейдите на страницу репозитория
2. Убедитесь что README.md отображается корректно
3. Проверьте что все файлы загружены
4. Убедитесь что лицензия отображается

### 8.3. Тестирование

1. Клонируйте репозиторий в новую папку
2. Установите зависимости: `npm install`
3. Запустите проект: `npm run dev`
4. Убедитесь что все работает

## 9. Дополнительные настройки

### 9.1. Защита ветки main

1. Перейдите в **Settings** → **Branches**
2. Нажмите **Add rule**
3. В **Branch name pattern** введите `main`
4. Включите:
   - Require pull request reviews before merging
   - Require status checks to pass before merging
   - Require branches to be up to date before merging

### 9.2. Настройка Actions

1. Перейдите в **Actions**
2. Включите GitHub Actions для репозитория
3. Настройте автоматические проверки

### 9.3. Настройка уведомлений

1. Перейдите в **Settings** → **Notifications**
2. Настройте уведомления о:
   - Issues
   - Pull requests
   - Releases
   - Discussions

## 10. Публикация релиза

### 10.1. Создание релиза

1. Перейдите в **Releases**
2. Нажмите **Create a new release**
3. Заполните:
   - **Tag version**: `v1.0.0`
   - **Release title**: `Fast Food Simulator v1.0.0`
   - **Description**: Описание изменений
4. Нажмите **Publish release**

### 10.2. Автоматические релизы

Создайте файл `.github/workflows/release.yml` для автоматических релизов.

## ✅ Готово!

Ваш проект теперь полностью настроен и готов к использованию на GitHub!

### Полезные ссылки

- [GitHub Docs](https://docs.github.com/)
- [GitHub Actions](https://docs.github.com/en/actions)
- [GitHub Pages](https://pages.github.com/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)

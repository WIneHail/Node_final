# Notes

Приложение для управления заметками с поддержкой Markdown, генерации PDF и аутентификации. Дипломный проект.

## Возможности

- Регистрация и вход (JWT, httpOnly cookie)
- CRUD заметок: создание, просмотр, редактирование, архив, удаление
- Markdown-редактор (EasyMDE)
- Поиск и пагинация списка заметок
- Генерация PDF из заметки (Puppeteer)
- Архив и массовое удаление архивных заметок
- SSR-страницы (Nunjucks) + client-side SPA (Svelte)

## Стек

| Слой           | Технологии                                    |
| -------------- | --------------------------------------------- |
| Backend        | Node.js 24.x, Express 4, Nunjucks (SSR), Knex |
| Frontend       | Svelte 3, Rollup, svelte-spa-router, EasyMDE  |
| База данных    | PostgreSQL                                    |
| Аутентификация | JWT + bcryptjs                                |
| PDF            | @sparticuz/chromium-min                       |
| Деплой         | Vercel                                        |

## Структура проекта

```
├── api/
│   ├── index.js            # точка входа Express, SSR-маршруты, статика
│   ├── config/db.js        # инициализация Knex
│   ├── routes/             # userRoute, noteRoute
│   ├── controllers/        # userController, noteController
│   ├── services/           # userService, notesService
│   ├── providers/          # userProvider, noteProvider
│   └── middlewares/auth.js # проверка JWT
├── frontend-src/           # исходники Svelte-SPA
│   ├── main.js             # вход: монтирует App
│   ├── App.svelte          # роутер SPA
│   ├── Main.svelte         # список заметок
│   ├── NoteCard/NoteEdit/NoteNew/NoteView.svelte
│   ├── api.js              # fetch-клиент API
│   └── lib.js
├── views/                  # Nunjucks-шаблоны (SSR)
│   ├── _layout.njk
│   ├── index.njk           # страница логина/регистрации
│   └── dashboard.njk       # контейнер SPA
├── public/                 # собранный фронтенд (bundle.js/css)
├── migrations/             # Knex-миграции (users, notes)
├── seeds/                  # сиды (админ + тестовая заметка)
├── knexfile.js             # конфигурация БД (dev / prod)
├── rollup.config.js        # сборка Svelte → public/
└── vercel.json             # конфигурация деплоя
```

## Установка

```bash
cd 99_diploma
npm install
```

## Конфигурация

Файл `.env` игнорируется git (см. `.gitignore`). Создайте его на основе шаблона ниже:

```bash
# --- Development PostgreSQL (локальная БД) ---
DB_HOST_DEV
DB_PORT_DEV
DB_USER_DEV
DB_PASSWORD_DEV
DB_NAME_DEV

# --- Production PostgreSQL (строка подключения) ---
POSTGRES_URI

# --- Приложение ---
PORT
JWT_SECRET
```

| Переменная                                                                    | Назначение                                                |
| ----------------------------------------------------------------------------- | --------------------------------------------------------- |
| `DB_HOST_DEV`, `DB_PORT_DEV`, `DB_USER_DEV`, `DB_PASSWORD_DEV`, `DB_NAME_DEV` | Подключение к локальной PostgreSQL в режиме `development` |
| `POSTGRES_URI`                                                                | Строка подключения к PostgreSQL в режиме `production`     |
| `PORT`                                                                        | Порт HTTP-сервера (по умолчанию `3000`)                   |
| `JWT_SECRET`                                                                  | Секрет для подписи JWT — **обязательно** смените          |
| `ALLOWED_ORIGIN`                                                              | Разрешённый origin для CORS                               |

> Режим выбирается через `NODE_ENV`: `development` использует `DB_*_DEV`, `production` — `POSTGRES_URI` (см. `knexfile.js`).

## База данных

Схема создаётся миграциями Knex:

- `users` — `id`, `username` (уникальный), `password` (bcrypt-хэш), `is_deleted`, timestamps
- `notes` — `id`, `title`, `text`, `is_deleted`, `is_archive`, `user_id` → `users.id`, timestamps

Сид создаёт пользователя `admin` и одну тестовую заметку.

```bash
# Применить миграции
npx knex migrate:latest

# Запустить сиды
npx knex seed:run

# Откатить последний шаг миграции (production)
npm run rollback:prod
```

## Запуск

### Development

```bash
npm run dev
```

Скрипт: собирает фронтенд (Rollup), применяет миграции, запускает сиды и поднимает сервер в режиме `nodemon` (автоперезагрузка при изменениях `.js`/`.njk`).

Сервер: **http://localhost:3000**

### Production

```bash
npm start
```

Скрипт: `knex migrate:latest` → `knex seed:run` → `node api/index.js` (всё с `NODE_ENV=production`).

## Учётные данные по умолчанию

Создаются сидом:

- **Логин:** `admin`
- **Пароль:** `PWR007$`

> ⚠️ Смените пароль перед любым публичным использованием.

## Сборка фронтенда

```bash
npm run build
```

Собирает `frontend-src/` в `public/bundle.js` и `public/bundle.css` (IIFE, minify). Файлы `public/bundle.*` игнорируются git и генерируются при сборке.

## API

Все маршруты заметок требуют авторизации (JWT в cookie).

### Пользователь

| Метод | Путь      | Описание                 |
| ----- | --------- | ------------------------ |
| POST  | `/signup` | Регистрация (urlencoded) |
| POST  | `/login`  | Вход (urlencoded)        |
| GET   | `/logout` | Выход                    |

### Заметки

| Метод  | Путь                   | Описание                                |
| ------ | ---------------------- | --------------------------------------- |
| GET    | `/note`                | Список (query: `page`, `search`, `age`) |
| POST   | `/note/new`            | Создать `{ title, text }`               |
| GET    | `/note/:id`            | Получить заметку                        |
| PATCH  | `/note/:id/edit`       | Редактировать `{ title, text }`         |
| PATCH  | `/note/:id/archive`    | В архив                                 |
| PATCH  | `/note/:id/unarchive`  | Из архива                               |
| DELETE | `/note/:id`            | Удалить                                 |
| DELETE | `/note/archive/delete` | Удалить все архивные                    |
| GET    | `/note/pdf/:id`        | Скачать PDF                             |

### SSR-страницы

| Метод | Путь         | Описание                                                  |
| ----- | ------------ | --------------------------------------------------------- |
| GET   | `/`          | Страница логина (редирект в `/dashboard` при авторизации) |
| GET   | `/dashboard` | SPA-дашборд                                               |

## Деплой на Vercel

Проект уже привязан к Vercel (`.vercel/repo.json` → `node-final`).

```bash
npm run build          # собрать фронтенд
npm run migrate        # миграция бд и сид
npx vercel login
npx vercel             # preview-деплой
npx vercel --prod      # production-деплой
```

В Vercel Dashboard задайте переменные окружения: `POSTGRES_URI`, `JWT_SECRET`, `ALLOWED_ORIGIN` (= домен Vercel), `NODE_ENV=production`.

> ⚠️ Для serverless-деплоя требуется: (1) `app.listen()` под условием `NODE_ENV !== "production"`, (2) `rewrites` в `vercel.json` для маршрутов Express, (3) Node 22 (Vercel может не поддерживать 24.x), (4) `maxDuration` для PDF-функции.

## Скрипты

| Команда                 | Описание                                        |
| ----------------------- | ----------------------------------------------- |
| `npm start`             | Production: миграции + сиды + запуск            |
| `npm run dev`           | Development: сборка + миграции + сиды + nodemon |
| `npm run build`         | Сборка фронтенда (Rollup)                       |
| `npm run rollback:prod` | Откат последней миграции (production)           |
| `npm run migrate`       | Миграция бд и сид (production)                  |
| `npm test`              | Заглушка (тесты не написаны)                    |

## Лицензия

Apache-2.0

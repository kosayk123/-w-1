# w-1 — Персональный сайт

Современный сайт-визитка разработчика с бэкендом на Node.js + Express и базой данных SQLite.

## 🚀 Быстрый старт

```bash
# Установка зависимостей
npm install

# Запуск сервера
npm start
```

Откройте: http://localhost:3000

## 📁 Структура

```
w-1/
├── server.js           # Сервер Express + API
├── public/             # Фронтенд
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── package.json
└── README.md
```

## 🛠 API

- `GET /api/profile` — данные профиля
- `GET /api/skills` — навыки
- `GET /api/projects` — проекты
- `POST /api/contact` — отправить сообщение

## 📄 Лицензия

MIT

const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 3000;

// Инициализация базы данных
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Создание таблиц
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      link_url TEXT,
      github_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      level TEXT DEFAULT 'middle',
      description TEXT,
      icon TEXT DEFAULT 'code'
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bio TEXT,
      location TEXT,
      github_username TEXT,
      avatar_url TEXT
    )
  `);

  // Данные по умолчанию
  const profileCount = db.prepare('SELECT COUNT(*) as count FROM profile').get().count;
  if (profileCount === 0) {
    db.prepare(`
      INSERT INTO profile (bio, location, github_username, avatar_url) VALUES
      (
        'Разработчик полного цикла с опытом создания веб-приложений. Увлечён современными технологиями, чистым кодом и удобными интерфейсами. Люблю решать сложные задачи и изучать новое.',
        'Москва, Россия',
        'aleks',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face'
      )
    `).run();
  }

  const projectsCount = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
  if (projectsCount === 0) {
    db.prepare(`
      INSERT INTO projects (title, description, image_url, link_url, github_url) VALUES
      ('E-commerce Платформа', 'Интернет-магазин с корзиной, оплатой и админ-панелью. React + Node.js + PostgreSQL', 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=250&fit=crop', 'https://example.com/shop', 'https://github.com/aleks/ecommerce'),
      ('Task Manager', 'Приложение для управления задачами с синхронизацией в реальном времени. WebSocket + MongoDB', 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=250&fit=crop', 'https://example.com/tasks', 'https://github.com/aleks/task-manager'),
      ('Weather Dashboard', 'Погодное приложение с прогнозом и картами. OpenWeatherMap API + Vue.js', 'https://images.unsplash.com/photo-1592210454359-9073f2f6e8b3?w=400&h=250&fit=crop', 'https://example.com/weather', 'https://github.com/aleks/weather-app')
    `).run();
  }

  const skillsCount = db.prepare('SELECT COUNT(*) as count FROM skills').get().count;
  if (skillsCount === 0) {
    db.prepare(`
      INSERT INTO skills (name, level, description, icon) VALUES
      ('JavaScript/TypeScript', 'advanced', 'ES6+, async/await, generics, декораторы', 'code'),
      ('Node.js', 'advanced', 'Express, NestJS, REST API, GraphQL, микросервисы', 'server'),
      ('React', 'advanced', 'Hooks, Redux, Context API, Next.js, оптимизация', 'react'),
      ('Python', 'middle', 'Django, FastAPI, скрипты автоматизации', 'python'),
      ('SQL/NoSQL', 'advanced', 'PostgreSQL, MongoDB, Redis, оптимизация запросов', 'database'),
      ('Docker', 'middle', 'Контейнеризация, docker-compose, CI/CD', 'docker'),
      ('Git', 'advanced', 'Ветвление, rebase, code review, workflow', 'git'),
      ('HTML/CSS', 'advanced', 'Semantic HTML, CSS Grid, Flexbox, анимации', 'palette')
    `).run();
  }
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Утилита для HTTPS запросов
function fetchFromURL(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    }).on('error', reject);
  });
}

// ==================== API Routes ====================

// Получить профиль
app.get('/api/profile', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profile LIMIT 1').get();
    res.json({ success: true, data: profile || {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Обновить профиль
app.put('/api/profile', (req, res) => {
  try {
    const { bio, location, github_username } = req.body;
    db.prepare(`
      UPDATE profile SET bio = ?, location = ?, github_username = ?
      WHERE id = 1
    `).run(bio, location, github_username);
    res.json({ success: true, message: 'Профиль обновлён' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Получить проекты (с опцией GitHub)
app.get('/api/projects', async (req, res) => {
  try {
    const { from_github, username } = req.query;
    
    if (from_github === 'true') {
      const ghUser = username || 'aleks';
      try {
        const repos = await fetchFromURL(`https://api.github.com/users/${ghUser}/repos?sort=updated&per_page=6`);
        const projects = repos.map(repo => ({
          id: repo.id,
          title: repo.name,
          description: repo.description || 'Без описания',
          image_url: `https://opengraph.githubassets.com/1/${ghUser}/${repo.name}`,
          link_url: repo.html_url,
          github_url: repo.html_url,
          stars: repo.stargazers_count,
          language: repo.language
        }));
        return res.json({ success: true, data: projects, source: 'github' });
      } catch (err) {
        // Fallback к локальным проектам
      }
    }
    
    const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
    res.json({ success: true, data: projects, source: 'local' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Создать проект
app.post('/api/projects', (req, res) => {
  try {
    const { title, description, image_url, link_url, github_url } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Название обязательно' });
    }
    const result = db.prepare(`
      INSERT INTO projects (title, description, image_url, link_url, github_url)
      VALUES (?, ?, ?, ?, ?)
    `).run(title, description || '', image_url || '', link_url || '', github_url || '');
    res.status(201).json({ success: true, data: { id: result.lastInsertRowid, title } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Удалить проект
app.delete('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    res.json({ success: true, message: 'Проект удалён' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Получить навыки
app.get('/api/skills', (req, res) => {
  try {
    const skills = db.prepare('SELECT * FROM skills ORDER BY id').all();
    res.json({ success: true, data: skills });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Создать навык
app.post('/api/skills', (req, res) => {
  try {
    const { name, level, description, icon } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: 'Название обязательно' });
    }
    const result = db.prepare(`
      INSERT INTO skills (name, level, description, icon)
      VALUES (?, ?, ?, ?)
    `).run(name, level || 'middle', description || '', icon || 'code');
    res.status(201).json({ success: true, data: { id: result.lastInsertRowid, name } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Отправить контактное сообщение
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'Все поля обязательны' });
    }
    db.prepare(`
      INSERT INTO contacts (name, email, message)
      VALUES (?, ?, ?)
    `).run(name, email, message);
    res.status(201).json({ success: true, message: 'Сообщение отправлено' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Получить все контактные сообщения
app.get('/api/contacts', (req, res) => {
  try {
    const contacts = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
    res.json({ success: true, data: contacts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Прокси для GitHub API
app.get('/api/github/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const data = await fetchFromURL(`https://api.github.com/users/${username}`);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Прокси для GitHub репозиториев
app.get('/api/github/:username/repos', async (req, res) => {
  try {
    const { username } = req.params;
    const data = await fetchFromURL(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Индексная страница
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Инициализация БД и запуск
initDatabase();

app.listen(PORT, () => {
  console.log(`✅ Сервер запущен: http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`🐙 GitHub API прокси: http://localhost:${PORT}/api/github/:username`);
});

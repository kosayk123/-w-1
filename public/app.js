// API URL
const API_URL = window.location.origin + '/api';

// Состояние
let currentProjectSource = 'local';

// Иконки для навыков
const skillIcons = {
    'code': '💻',
    'server': '🖥️',
    'react': '⚛️',
    'python': '🐍',
    'database': '🗄️',
    'docker': '🐳',
    'git': '📦',
    'palette': '🎨',
    'default': '🔧'
};

// Уровни навыков
const levelLabels = {
    'beginner': 'Начинающий',
    'middle': 'Средний',
    'advanced': 'Продвинутый',
    'expert': 'Эксперт'
};

// ==================== Profile ====================

async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/profile`);
        const result = await response.json();
        
        if (result.success && result.data) {
            updateProfile(result.data);
        }
    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
    }
}

function updateProfile(profile) {
    if (profile.avatar_url) {
        document.getElementById('avatar').src = profile.avatar_url;
    }
    if (profile.location) {
        document.getElementById('location').textContent = profile.location;
    }
    if (profile.github_username) {
        // Обновляем ссылки на GitHub
        document.querySelectorAll('a[href*="github.com/aleks"]').forEach(link => {
            link.href = link.href.replace('aleks', profile.github_username);
        });
    }
}

// ==================== Skills ====================

async function loadSkills() {
    try {
        const response = await fetch(`${API_URL}/skills`);
        const result = await response.json();
        
        if (result.success) {
            renderSkills(result.data);
        } else {
            showSkillsError('Не удалось загрузить навыки');
        }
    } catch (error) {
        showSkillsError('Ошибка подключения к серверу');
        console.error(error);
    }
}

function renderSkills(skills) {
    const container = document.getElementById('skills-container');
    container.innerHTML = skills.map(skill => `
        <div class="skill-card">
            <div class="skill-icon">${getSkillIcon(skill.icon)}</div>
            <h3>${escapeHtml(skill.name)}</h3>
            <p>${escapeHtml(skill.description || '')}</p>
            <span class="skill-level">${getLevelLabel(skill.level)}</span>
        </div>
    `).join('');
}

function getSkillIcon(iconName) {
    return skillIcons[iconName] || skillIcons.default;
}

function getLevelLabel(level) {
    return levelLabels[level] || levelLabels.middle;
}

function showSkillsError(message) {
    const container = document.getElementById('skills-container');
    container.innerHTML = `
        <div class="skill-card">
            <div class="skill-icon">⚠️</div>
            <h3>Ошибка</h3>
            <p>${escapeHtml(message)}</p>
        </div>
    `;
}

// ==================== Projects ====================

async function loadProjects(source = 'local') {
    const container = document.getElementById('projects-container');
    container.innerHTML = `
        <div class="project-card loading">
            <div class="spinner"></div>
            <p>Загрузка проектов...</p>
        </div>
    `;
    
    try {
        const url = source === 'github' 
            ? `${API_URL}/projects?from_github=true`
            : `${API_URL}/projects`;
            
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.success) {
            renderProjects(result.data, result.source);
            currentProjectSource = result.source || source;
        } else {
            showProjectsError('Не удалось загрузить проекты');
        }
    } catch (error) {
        showProjectsError('Ошибка подключения к серверу');
        console.error(error);
    }
}

function renderProjects(projects, source) {
    const container = document.getElementById('projects-container');
    
    if (!projects || projects.length === 0) {
        container.innerHTML = `
            <div class="project-card">
                <div class="project-content">
                    <h3>Нет проектов</h3>
                    <p>Проекты пока не добавлены</p>
                </div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = projects.map(project => `
        <div class="project-card">
            <img src="${escapeHtml(project.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=250&fit=crop')}" 
                 alt="${escapeHtml(project.title)}" 
                 class="project-image"
                 onerror="this.src='https://via.placeholder.com/400x250?text=Project'">
            <div class="project-content">
                <h3>${escapeHtml(project.title)}</h3>
                <p>${escapeHtml(project.description || 'Без описания')}</p>
                <div class="project-meta">
                    ${project.language ? `<span>🏷️ ${escapeHtml(project.language)}</span>` : ''}
                    ${project.stars !== undefined ? `<span>⭐ ${project.stars}</span>` : ''}
                    <span>📁 ${source === 'github' ? 'GitHub' : 'Локальный'}</span>
                </div>
                <div class="project-links">
                    ${project.github_url ? `<a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener" class="project-link">→ GitHub</a>` : ''}
                    ${project.link_url && project.link_url !== '#' ? `<a href="${escapeHtml(project.link_url)}" target="_blank" rel="noopener" class="project-link">→ Демо</a>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function showProjectsError(message) {
    const container = document.getElementById('projects-container');
    container.innerHTML = `
        <div class="project-card">
            <div class="project-content">
                <h3>⚠️ Ошибка</h3>
                <p>${escapeHtml(message)}</p>
            </div>
        </div>
    `;
}

// Фильтр проектов
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadProjects(btn.dataset.source);
    });
});

// ==================== Contact Form ====================

document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    const messageDiv = document.getElementById('form-message');
    const submitBtn = document.querySelector('.btn-submit');
    
    // Валидация
    if (!name || !email || !message) {
        messageDiv.textContent = 'Заполните все поля';
        messageDiv.className = 'form-message error';
        return;
    }
    
    // Блокировка кнопки
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Отправка...</span>';
    
    try {
        const response = await fetch(`${API_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, message })
        });
        
        const result = await response.json();
        
        if (result.success) {
            messageDiv.textContent = '✅ Сообщение успешно отправлено!';
            messageDiv.className = 'form-message success';
            document.getElementById('contact-form').reset();
        } else {
            messageDiv.textContent = `❌ ${result.error || 'Ошибка отправки'}`;
            messageDiv.className = 'form-message error';
        }
    } catch (error) {
        messageDiv.textContent = '❌ Ошибка подключения к серверу';
        messageDiv.className = 'form-message error';
        console.error(error);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <span>Отправить сообщение</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
        `;
    }
    
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = 'form-message';
    }, 5000);
});

// ==================== Theme Toggle ====================

const themeToggle = document.getElementById('theme-toggle');

// Проверка сохранённой темы
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ==================== Smooth Scroll ====================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== Утилиты ====================

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== Инициализация ====================

document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadSkills();
    loadProjects();
});

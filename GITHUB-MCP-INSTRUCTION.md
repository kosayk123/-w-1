# GitHub MCP Server — Инструкция

## 🔑 Шаг 1: Создайте GitHub Token

1. Откройте: https://github.com/settings/tokens
2. Нажмите **Generate new token (classic)**
3. Выберите разрешения:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `read:org` (Read org membership)
4. Нажмите **Generate token**
5. **Скопируйте токен** (покажется один раз!)

---

## 📦 Шаг 2: Выберите способ подключения

### Вариант 1: Remote MCP Server (проще, рекомендуется)

Сервер размещается на GitHub, ничего устанавливать не нужно.

**Для VS Code с GitHub Copilot:**
1. Установите расширение: **GitHub Copilot**
2. Войдите в GitHub через VS Code
3. MCP сервер подключится автоматически через Copilot

**Для Cursor:**
1. Settings → Features → MCP Servers
2. Add new server:
   - Name: `github`
   - Type: `HTTP`
   - URL: `https://api.githubcopilot.com/mcp/`

**Для Claude Desktop:**
```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```

---

### Вариант 2: Local MCP Server (требует Docker)

**1. Установите Docker Desktop:**
- Скачайте: https://desktop.docker.com/
- Установите и запустите

**2. Запустите MCP сервер:**

```powershell
# Установите токен
$env:GITHUB_PAT="ВАШ_ТОКЕН_ЗДЕСЬ"

# Запуск сервера
docker run -i --rm `
  -e GITHUB_PERSONAL_ACCESS_TOKEN=$env:GITHUB_PAT `
  ghcr.io/github/github-mcp-server
```

**3. Конфигурация для MCP-хоста:**

```json
{
  "mcpServers": {
    "github": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e",
        "GITHUB_PERSONAL_ACCESS_TOKEN",
        "ghcr.io/github/github-mcp-server"
      ],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${input:github_token}"
      }
    }
  },
  "inputs": [
    {
      "type": "promptString",
      "id": "github_token",
      "description": "GitHub Personal Access Token",
      "password": true
    }
  ]
}
```

---

## 🛠 Доступные инструменты

### Репозитории
| Инструмент | Описание |
|------------|----------|
| `get_file_contents` | Получить содержимое файлов |
| `create_or_update_file` | Создать/обновить файл |
| `list_branches` | Список веток |
| `create_branch` | Создать ветку |
| `search_repositories` | Поиск репозиториев |

### Issues
| Инструмент | Описание |
|------------|----------|
| `create_issue` | Создать задачу |
| `get_issue` | Получить задачу |
| `list_issues` | Список задач |
| `add_issue_comment` | Добавить комментарий |
| `assign_copilot_to_issue` | Назначить Copilot |

### Pull Requests
| Инструмент | Описание |
|------------|----------|
| `create_pull_request` | Создать PR |
| `get_pull_request` | Получить PR |
| `list_pull_requests` | Список PR |
| `merge_pull_request` | Смержить PR |
| `request_copilot_review` | Запросить review |

### Actions
| Инструмент | Описание |
|------------|----------|
| `list_workflows` | Список workflows |
| `run_workflow` | Запустить workflow |
| `get_workflow_run` | Статус запуска |
| `list_job_logs` | Логи джобов |

---

## 💡 Примеры использования

### Через MCP-хост (в чате)

Просто пишите:
- "Посмотри файлы в репозитории aleks/w-1"
- "Создай issue с описанием бага"
- "Покажи последние pull requests"
- "Найди все открытые issues в моём репозитории"

### Конкретные запросы:

**Просмотр файлов:**
```
Покажи содержимое server.js в репозитории aleks/w-1
```

**Создание issue:**
```
Создай issue с заголовком "Bug: форма не отправляется" и описанием проблемы
```

**Пулл реквесты:**
```
Покажи мои открытые pull requests
```

**Поиск репозиториев:**
```
Найди репозитории с темой "nodejs website"
```

---

## 🔐 Безопасность

- ✅ Никогда не коммитьте токен в git
- ✅ Используйте `.gitignore` для файлов с токенами
- ✅ Создавайте токены с минимальными разрешениями
- ✅ Регулярно обновляйте токены

### Пример `.gitignore`:
```
.env
*.token
mcp-config.local.json
```

---

## 📚 Ссылки

- [Официальная документация](https://github.com/github/github-mcp-server)
- [Docker образ](https://ghcr.io/github/github-mcp-server)
- [Последние релизы](https://github.com/github/github-mcp-server/releases)
- [Создание токена](https://github.com/settings/tokens)

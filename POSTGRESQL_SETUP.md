# Установка PostgreSQL для TaskFlow (Windows)

1. Откройте официальную страницу загрузки: https://www.postgresql.org/download/windows/.
2. Перейдите к интерактивному установщику EDB для Windows x86-64.
3. В установщике оставьте отмеченными **PostgreSQL Server**, **pgAdmin 4** и **Command Line Tools**. Stack Builder для этой работы не нужен.
4. Оставьте порт `5432` и пользователя `postgres`. Придумайте пароль и сохраните его локально: он понадобится один раз для настройки TaskFlow. Пароль не отправляйте в чат и не добавляйте в Git.
5. После установки откройте папку `taskflow`, запустите PowerShell в этой папке и выполните:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup-db.ps1
```

Скрипт найдёт `psql.exe`, запросит пароль в скрытом поле, создаст базу `taskflow`, выполнит `server/src/db/schema.sql` и сформирует `server/.env` с переменными `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` и `SESSION_SECRET`. Пароль не выводится на экран; он записывается только в локальный `server/.env`.

Затем установите зависимости из корня проекта:

```powershell
npm install
npm run install:all
```

Для запуска откройте два терминала в папке `taskflow`:

```powershell
npm run dev --prefix server
```

```powershell
npm run dev --prefix client
```

Откройте `http://localhost:5173` и зарегистрируйте свой аккаунт. Сервис PostgreSQL должен оставаться запущенным. Не передавайте никому `server/.env`.

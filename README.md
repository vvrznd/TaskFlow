# TaskFlow

TaskFlow — учебный full-stack веб-сервис для управления персональными задачами.

## Возможности

- Регистрация, вход и выход пользователя.
- Серверные сессии PostgreSQL и cookie.
- Личный кабинет с данными пользователя и статистикой (всего задач, в работе, готово).
- Создание, просмотр, изменение и удаление задач (CRUD).
- Описания задач, проекты, статусы, приоритеты и сроки.
- Статистика по общему числу задач, задачам в работе и завершённым задачам.
- Поиск и фильтрация задач по статусу, приоритету и проекту; кнопки сброса фильтров и обновления списка.
- Отдельные страницы задач на React Router.
- Разделение задач по пользователям на стороне сервера.
- Постоянное хранение данных в PostgreSQL.
- Обработка ошибок API и состояния загрузки.
- Автоматические тесты сервера и React-компонентов.
- Production-сборка клиента, которую Express раздает на порту 3000.

## Технологии

React, Vite, React Router, Node.js, Express, PostgreSQL, pg, express-session,
connect-pg-simple, bcrypt, Vitest, Supertest и React Testing Library.

## Требования

- Node.js 24 LTS или совместимая актуальная LTS-версия.
- npm.
- PostgreSQL.
- Git.

## Структура проекта

```text
taskflow/
  client/
    src/
      api/
      components/
      pages/
      tests/
  server/
    src/
      db/
      middleware/
      tests/
      validation/
    .env.example
    requests.http
  setup-db.ps1
  README.md
```

## Подготовка PostgreSQL

1. Установите и запустите службу PostgreSQL.
2. Из корневой папки проекта запустите PowerShell-скрипт:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\setup-db.ps1
```

Скрипт запросит пароль пользователя `postgres`, создаст базы `taskflow` и
`taskflow_test`, применит к обеим базам `server/src/db/schema.sql` и создаст
локальный `server/.env`.

`taskflow` используется приложением. `taskflow_test` используется только
автоматическими серверными тестами. Тесты очищают таблицы только в
`taskflow_test`, не затрагивая рабочую базу `taskflow`.

Если скрипт уже запускался до добавления тестовой базы, запустите его повторно:
существующая база не удаляется, недостающая создается.

## Установка зависимостей

Из корневой папки TaskFlow:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
npm run install:all
```

Если PowerShell снова блокирует `npm.ps1`, используйте `npm.cmd` вместо `npm`
в командах. Например: `npm.cmd run install:all`.

## Запуск в режиме разработки

Откройте два терминала из корневой папки проекта.

Терминал 1 — сервер:

```powershell
npm run dev --prefix server
```

Терминал 2 — клиент:

```powershell
npm run dev --prefix client
```

Откройте `http://localhost:5173`. API доступен по адресу
`http://localhost:3000/api`.

## Тестирование

Серверные тесты запускаются в отдельной базе `taskflow_test`:

```powershell
npm test --prefix server
```

Клиентские тесты:

```powershell
npm test --prefix client
```

Все тесты одной командой из корня:

```powershell
npm test
```

Серверный набор содержит 14 интеграционных тестов: health и соединение с PostgreSQL, 401 для гостя, регистрацию и вход, профиль, список и создание задач, PATCH с сохранением неизменённых полей, SQL-статистику, ошибки 400 для некорректных данных и даты, 404 для неизвестного API endpoint и чужой задачи, а также DELETE 204.

Тесты выполняются только в отдельной базе taskflow_test.

Клиентские тесты проверяют отображение карточки задачи, защиту маршрута и
компонент состояния ошибки.

## Production-сборка и запуск

Сначала из корневой папки выполните:

```powershell
npm run build
```

Затем запустите production-сервер:

```powershell
npm run start:prod --prefix server
```

Откройте `http://localhost:3000`. В production Express обслуживает и API, и
готовые файлы React из `client/dist`. Прямое открытие адресов `/tasks` и
`/profile` также должно работать без Vite dev-сервера.

## Проверка API

В `server/requests.http` находятся примеры запросов для проверки health,
авторизации, создания задачи, фильтрации и ошибок. Для защищенных запросов
сначала выполните регистрацию или вход, чтобы браузер/REST Client сохранил
сессионную cookie.

## Безопасность

- `server/.env` содержит DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, SESSION_SECRET и локальные настройки; файл не должен попадать в Git.
- В репозиторий добавляется только `server/.env.example`.
- Пароли пользователей сохраняются в виде bcrypt-хешей.
- Серверная авторизация проверяет сессию; `user_id` задачи берётся из
  сессии, а не из тела запроса.
- Все запросы к задачам ограничиваются `user_id` текущего пользователя.
- `COOKIE_SECURE=false` используется только для локального запуска через HTTP; при размещении за HTTPS установите `COOKIE_SECURE=true`.
- SQL-запросы используют параметризованные значения.

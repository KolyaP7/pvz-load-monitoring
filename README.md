# Мониторинг загрузки ПВЗ

## Запуск в Docker

Из корня проекта скопируйте `.env.example` в `.env` и заполните
`DATABASE_PASSWORD`. Для проверки входа на чистой базе задайте также
`BOOTSTRAP_LOGIN` и `BOOTSTRAP_PASSWORD`. При первом запуске бэкенд создаст
учётную запись с хешем BCrypt. API ожидает BCrypt-хеши и для записей, которые
уже есть в базе. После создания записи переменные для неё можно
убрать из `.env`. Повторный запуск сохраняет пароль существующей записи.

```sh
docker compose up -d --build --wait
docker compose ps
```

Приложение доступно на [localhost:8080](http://127.0.0.1:8080), форма входа —
на [localhost:8080/login](http://127.0.0.1:8080/login). Nginx раздаёт сборку React
и проксирует запросы `/api/` в Spring Boot. PostgreSQL хранит данные в томе
`postgres-data`. Адрес и порт фронтенда задаются в `.env` через `APP_HOST` и
`APP_PORT`. На сервере за HTTPS-прокси направьте прокси на опубликованный порт.

```sh
docker compose logs -f backend
docker compose down
```

## Сборка без Docker

Нужны Node.js 24 и JDK 21. Для запуска бэкенда задайте `DATABASE_URL`,
`DATABASE_USER` и `DATABASE_PASSWORD` для своей базы PostgreSQL.

```sh
npm ci
npm run build
cd backend
./gradlew test bootJar
java -jar build/libs/app.jar
```

Во втором терминале из корня проекта запустите `npm run dev`. По умолчанию Vite
проксирует API в `http://127.0.0.1:8080`. Для другого адреса задайте
`BACKEND_URL` при запуске Vite. Для локальной проверки без PostgreSQL можно
передать бэкенду `DATABASE_URL=jdbc:h2:mem:pvz` и `DATABASE_USER=sa`. Такая
база очищается при остановке бэкенда.

## Демоданные

Запустите бэкенд из каталога `backend` с JDK 21:

```sh
DATABASE_URL=jdbc:h2:file:./pvz-demo DATABASE_USER=sa \
  DEMO_DATA_ENABLED=true SERVER_ADDRESS=127.0.0.1 ./gradlew bootRun
```

Из корня проекта в отдельном терминале выполните `npm run dev` и откройте
страницу входа. Логин — `demo.analyst`, пароль — `PVZ-Demo-2026`.
Этот локальный набор создаётся один раз, когда включён `DEMO_DATA_ENABLED`.
Файловая база сохраняет данные после остановки. Для сброса паролей и
обычных аккаунтов этот режим не используется.

Дашборд, аналитика, операции, уведомления, ПВЗ, профиль и просмотр в настройках
получают данные аккаунта через API. Дневная и почасовая загрузка рассчитываются
из операций, расписания и лимитов ПВЗ. Ручная загрузка CSV из настроек
пока недоступна.

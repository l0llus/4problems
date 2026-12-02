# Books API

RESTful web service для керування книгами. Node.js + Express + PostgreSQL, автентифікація через JWT.

## Стек

- Node.js, Express 5
- PostgreSQL 16 (Docker), драйвер `pg` (Pool)
- Міграції: `node-pg-migrate`
- Валідація: `zod`
- Автентифікація: `jsonwebtoken` (HS256), `bcryptjs`
- Безпека та експлуатація: `helmet`, `cors`, `express-rate-limit`, `morgan`, `dotenv`

## Запуск

1. Встановити залежності:
   ```bash
   npm install
   ```
2. Створити `.env` на основі `.env.example` і задати власний `JWT_SECRET`.
3. Підняти базу даних:
   ```bash
   docker compose up -d
   ```
4. Застосувати міграції та наповнити базу (10 авторів, 60 книг):
   ```bash
   npm run migrate
   npm run seed
   ```
5. Запустити сервер:
   ```bash
   npm run dev
   ```
   Сервер: http://localhost:3000

## Змінні середовища

| Змінна | Опис |
|---|---|
| `PORT` | Порт сервера |
| `DATABASE_URL` | Рядок підключення до PostgreSQL |
| `JWT_SECRET` | Секрет підпису JWT |
| `JWT_EXPIRES_IN` | Термін дії токена (наприклад, `1h`) |
| `CORS_ORIGINS` | Дозволені джерела через кому |

## Архітектура

```
routes → controllers → services → repositories → PostgreSQL
```

- `routes/` задають шляхи та підключають middleware.
- `controllers/` працюють з HTTP (req/res, коди, заголовки), SQL не містять.
- `services/` містять бізнес-логіку, про HTTP не знають.
- `repositories/` єдине місце з SQL, усі запити параметризовані.
- `middlewares/` автентифікація, ролі, валідація, rate limit, обробка помилок.
- `validators/` zod-схеми.
- `errors/` власні класи помилок.
- `db/migrations/` схема бази, `db/seed.js` початкові дані.

## Модель даних

**authors**: `id`, `name` (UNIQUE), `country`

**books**: `id`, `title` (UNIQUE), `description` (text), `isbn`, `pages`, `price`, `rating`, `published_date` (date), `is_available` (boolean), `genre` (enum через CHECK: FANTASY, SCIFI, DETECTIVE, ROMANCE, HISTORY, NONFICTION), `language`, `cover_url`, `author_id` (FK → authors), `created_at`

**users**: `id`, `email` (UNIQUE), `password_hash`, `role` (USER | ADMIN), `created_at`

Індекси: `title` (через UNIQUE), `author_id`, `genre`, `price`.

## API

### Книги

| Метод | Шлях | Доступ | Коди |
|---|---|---|---|
| GET | `/api/books` | публічний | 200, 400 |
| GET | `/api/books/count` | публічний | 200, 400 |
| GET | `/api/books/:id` | публічний | 200, 400, 404 |
| POST | `/api/books` | USER, ADMIN | 201, 400, 401, 409 |
| PUT | `/api/books/:id` | USER, ADMIN | 204, 400, 401, 404, 409 |
| PATCH | `/api/books/:id` | USER, ADMIN | 204, 400, 401, 404, 409 |
| DELETE | `/api/books/:id` | лише ADMIN | 204, 401, 403, 404 |

**Параметри GET `/api/books` і `/api/books/count`:**

- `limit` (1–100, за замовчуванням 10), `offset` (≥ 0)
- `sort`: `id`, `title`, `price`, `rating`, `pages`, `published_date`
- `order`: `asc` | `desc`
- фільтри: `genre`, `author_id`, `is_available`, `min_price`, `max_price`, `search` (за назвою)

Загальна кількість записів повертається в заголовку `X-Total-Count`. POST повертає `201` із заголовком `Location`.

### Автентифікація

| Метод | Шлях | Опис |
|---|---|---|
| POST | `/api/auth/sign-up` | Реєстрація (`email`, `password` ≥ 8 символів), роль USER |
| POST | `/api/auth/sign-in` | Вхід, повертає `{ "token": "..." }` |

Захищені запити передають заголовок `Authorization: Bearer <token>`. Токен (HS256) містить `sub`, `role`, `iat`, `exp`. Ендпоінти автентифікації обмежені rate limit (20 запитів за 15 хвилин).

### Службові

- `GET /health` стан сервісу та доступність БД.

## Формат помилок

```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": [{ "field": "pages", "message": "..." }]
}
```

Стек викликів у відповідь не потрапляє.

## Ролі

- Адміністратор призначається вручну в базі:
  ```sql
  UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
  ```
  Після цього треба увійти повторно, щоб отримати токен з новою роллю.

## Безпека

- Паролі зберігаються лише як bcrypt-хеші (сіль генерується автоматично).
- Секрет JWT і параметри БД читаються з `.env`, файл `.env` не комітиться.
- Усі SQL-запити параметризовані; поля сортування беруться з білого списку.
- `helmet`, `cors` з явним списком джерел, rate limit на автентифікації.

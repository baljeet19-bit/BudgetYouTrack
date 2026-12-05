# BudgetYouTrack

BudgetYouTrack is a personal finance app for tracking income and expenses, setting monthly budgets, and reviewing spending. React handles the interface, while an Express REST API stores each account's records in MySQL.

## Features

| Page | What you can do |
| --- | --- |
| Dashboard | View your balance, income, expenses, recent transactions, and spending by category. |
| Transactions | Add, edit, and delete income or expenses. Filter by type, category, or month. |
| Categories | Use predefined categories or manage your own. Categories in use are protected from deletion. |
| Budgets | Set a monthly limit per category and see actual spending and the amount remaining. |
| Reports | Review monthly and category totals and export a monthly CSV. |
| Data | Download a JSON backup or merge records from a backup into your account. |

Registration and login are public. The finance pages require a session. The API stores the JWT in an HttpOnly cookie, uses CSRF tokens for authenticated writes, and scopes financial records to the signed-in account.

## Stack

- **Frontend** — JavaScript, React, Vite, Tailwind CSS, React Router, Recharts, and Axios
- **Backend** — Node.js, Express, MySQL, bcrypt, and Swagger UI

## Run locally

Use Node.js 24, npm, and MySQL 8. Run the setup commands from the repository root.

### 1. Set up the database

Create a database named `budgetyoutrack`. For a fresh database, apply the checked-in migrations in order, replacing `YOUR_MYSQL_USER` with your local MySQL username.

```sh
mysql -u YOUR_MYSQL_USER -p -e 'CREATE DATABASE IF NOT EXISTS budgetyoutrack CHARACTER SET utf8mb4'
mysql -u YOUR_MYSQL_USER -p budgetyoutrack < backend/migrations/001_create_users.sql
mysql -u YOUR_MYSQL_USER -p budgetyoutrack < backend/migrations/002_add_user_name.sql
mysql -u YOUR_MYSQL_USER -p budgetyoutrack < backend/migrations/003_create_predefined_categories.sql
```

<details>
<summary>Create the remaining tables on a fresh database</summary>

The checked-in migrations cover users and predefined categories. Open `mysql -u YOUR_MYSQL_USER -p budgetyoutrack` and run this schema to create the three finance tables.

```sql
CREATE TABLE categories (
  id VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  UNIQUE KEY (user_id, name),
  UNIQUE KEY (user_id, id),
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE transactions (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category_id VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(16,2) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  transaction_date DATE NOT NULL,
  KEY (user_id, transaction_date),
  FOREIGN KEY (user_id, category_id) REFERENCES categories(user_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE budgets (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category_id VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  budget_month DATE NOT NULL,
  amount DECIMAL(16,2) NOT NULL,
  UNIQUE KEY (user_id, category_id, budget_month),
  FOREIGN KEY (user_id, category_id) REFERENCES categories(user_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

</details>

### 2. Start the API

```sh
cp .env.example backend/.env
npm --prefix backend ci
```

In `backend/.env`, set `DB_USER` and `DB_PASSWORD` to your MySQL credentials, add `DB_PORT=3306` for the default MySQL port, and set `JWT_SECRET` to a random value. You can generate one with `openssl rand -hex 32`.

```sh
npm --prefix backend run dev
```

Swagger UI is available at [localhost:3000/api-docs](http://localhost:3000/api-docs). Log in there to set the session cookie, then put the returned `data.csrfToken` in the Swagger CSRF authorization field before trying protected writes.

### 3. Start the frontend

Create `frontend/.env` with the following line.

```dotenv
VITE_API_URL=http://localhost:3000/api
```

In a second terminal, run:

```sh
npm --prefix frontend ci
npm --prefix frontend run dev
```

Open [localhost:5173](http://localhost:5173) and register an account. If you use a different frontend origin, update `CLIENT_URL` in `backend/.env`.

## Checks

```sh
npm --prefix backend test
npm --prefix frontend run build
```

The default backend tests skip the MySQL integration cases. To include those cases, use a local test database and run `BUDGET_MYSQL_TEST=1 REPORT_MYSQL_TEST=1 npm --prefix backend test`.

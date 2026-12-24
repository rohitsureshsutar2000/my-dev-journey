# Node.js + Express + Sequelize + MySQL

## Setup

1. Install Node.js (LTS) and MySQL Server.
2. Create the database once in MySQL:

   ```sql
   CREATE DATABASE react_node_starter;
   ```

3. Edit `.env` and set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.
4. Install packages and start the API:

   ```bash
   npm install
   npm run dev
   ```

The server authenticates with MySQL, then runs `sequelize.sync({ alter: true })`.
The example `User` model creates/updates the `users` table automatically.

Health endpoint: `GET http://localhost:5000/api/health`

**Important:** `.env` is local configuration and is ignored by Git. Never commit real database passwords.
For production, use Sequelize migrations rather than `sync({ alter: true })`.

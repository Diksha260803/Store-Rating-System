# Store Rating Management System

React (Vite) + Tailwind frontend, Node/Express + PostgreSQL backend. Roles: System Administrator, Normal User, Store Owner.

## Run it

1. Install Node.js 18+ and PostgreSQL.
2. Create the database:
   ```
   psql -U postgres
   CREATE DATABASE store_rating_db;
   \q
   ```
3. Backend:
   ```
   cd server
   npm install
   ```
   Open `server/.env` and set `DB_PASSWORD` to your PostgreSQL password. Then:
   ```
   psql -U postgres -d store_rating_db -f sql/schema.sql
   psql -U postgres -d store_rating_db -f sql/seed.sql
   npm run dev
   ```
   You should see "PostgreSQL connected" and "Server running on http://localhost:5000".
4. Frontend (new terminal):
   ```
   cd client
   npm install
   npm run dev
   ```
   Open http://localhost:5173

## Sample logins

| Role | Email | Password |
|---|---|---|
| System Administrator | admin@example.com | Admin@123 |
| Normal User | rahul.user@example.com | User@123 |
| Store Owner | sunita.owner@example.com | Owner@123 |

More users: priya.user@example.com, amit.user@example.com (User@123); vikram.owner@example.com, meera.owner@example.com (Owner@123).

## API routes

| Method | Route | Who |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| PUT | /api/auth/change-password | any logged-in user |
| GET | /api/admin/dashboard | admin |
| POST | /api/admin/users | admin |
| POST | /api/admin/stores | admin |
| GET | /api/admin/users?name=&email=&address=&role= | admin |
| GET | /api/admin/users/:id | admin |
| GET | /api/admin/stores?name=&email=&address= | admin |
| GET | /api/admin/owners | admin |
| GET | /api/user/stores?search= | user |
| POST | /api/user/ratings | user |
| PUT | /api/user/ratings/:storeId | user |
| GET | /api/user/ratings/:storeId | user |
| GET | /api/owner/store | owner |
| GET | /api/owner/ratings | owner |

## Testing checklist

**Auth**
- [ ] Sign up with a short name (under 20 chars) -> error shown
- [ ] Sign up with password `abcdefgh` -> error (no uppercase / special)
- [ ] Sign up with a valid new user, then login
- [ ] Login with wrong password -> "Invalid email or password"
- [ ] Logout returns to login; visiting /admin while logged out redirects to /login
- [ ] A normal user opening /admin is sent back to their own page

**Admin** (admin@example.com)
- [ ] Dashboard shows 7 users, 3 stores, 7 ratings (with the seed data)
- [ ] Users page: filter by name, email, address and role
- [ ] Add a user with each role; duplicate email is rejected
- [ ] View an owner's details -> store rating is shown
- [ ] Stores page: filter works, average ratings are 4.0 / 3.5 / 4.0
- [ ] Add a store, choosing an owner from the dropdown
- [ ] Change password

**Normal user** (rahul.user@example.com)
- [ ] Stores list shows average rating and "Your Rating"
- [ ] Search by name and by address
- [ ] Select a rating on a rated store and click Update -> averages change
- [ ] Rate a store you have not rated (use a new user) -> Submit works, then the button says Update
- [ ] Change password, logout, login with the new password

**Store owner** (sunita.owner@example.com)
- [ ] Shows her store's average rating (4.0) and 3 raters with ratings
- [ ] After a user updates a rating, the owner's average changes
- [ ] Change password

## Common errors

| Problem | Fix |
|---|---|
| `password authentication failed for user "postgres"` | `DB_PASSWORD` in `server/.env` is wrong |
| `database "store_rating_db" does not exist` | Run `CREATE DATABASE store_rating_db;` |
| `relation "users" does not exist` | Run `sql/schema.sql` then `sql/seed.sql` |
| `function gen_salt(unknown, integer) does not exist` | pgcrypto is not installed; install the PostgreSQL "contrib" package, or on Windows re-run the installer and include it |
| `psql` is not recognized | Use "SQL Shell (psql)" from the Start menu, or add PostgreSQL's `bin` folder to PATH |
| `Cannot find module` on server start | Run `npm install` inside `server`; imports must end in `.js` |
| bcrypt fails to install | Use Node 18/20/22 LTS and run `npm install` again |
| Login says "Cannot reach the server" | Backend is not running, or `VITE_API_URL` in `client/.env` is wrong. Restart `npm run dev` after editing `.env` |
| CORS error in the browser console | Backend must be running on port 5000 with `app.use(cors())` (already in server.js) |
| `Invalid or expired token` | Logout and login again; `JWT_SECRET` must not change between login and use |
| Port 5000 already in use | Change `PORT` in `server/.env` and the port in `client/.env` |

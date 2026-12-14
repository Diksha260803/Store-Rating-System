-- Re-running this file wipes and recreates the tables (handy while learning)
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS stores;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id        SERIAL PRIMARY KEY,
    name      VARCHAR(60)  NOT NULL,
    email     VARCHAR(255) NOT NULL UNIQUE,
    password  VARCHAR(255) NOT NULL,
    address   VARCHAR(400),
    role      VARCHAR(10)  NOT NULL DEFAULT 'user'
              CHECK (role IN ('admin', 'user', 'owner'))
);

CREATE TABLE stores (
    id        SERIAL PRIMARY KEY,
    name      VARCHAR(60)  NOT NULL,
    email     VARCHAR(255) NOT NULL UNIQUE,
    address   VARCHAR(400),
    owner_id  INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE ratings (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    store_id    INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, store_id)
);

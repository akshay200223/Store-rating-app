-- ============================================================
-- Store Rating App - Database Schema
-- Run this file once to set up your PostgreSQL database
-- ============================================================

-- Create ENUM for user roles
CREATE TYPE user_role AS ENUM ('admin', 'user', 'owner');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(60)  NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  address    VARCHAR(400),
  role       user_role    NOT NULL DEFAULT 'user',
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Stores table
CREATE TABLE IF NOT EXISTS stores (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(60)  NOT NULL,
  email      VARCHAR(255),
  address    VARCHAR(400),
  owner_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Ratings table (one rating per user per store)
CREATE TABLE IF NOT EXISTS ratings (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  store_id   INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  rating     SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, store_id)
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_ratings_store   ON ratings(store_id);
CREATE INDEX IF NOT EXISTS idx_ratings_user    ON ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_stores_owner    ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_users_email     ON users(email);

-- Seed: default admin account
-- Password: Admin@1234  (change after first login!)
INSERT INTO users (name, email, password, address, role)
VALUES (
  'System Administrator',
  'admin@storerating.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- Admin@1234
  'Head Office',
  'admin'
) ON CONFLICT (email) DO NOTHING;

-- MeditActive REST API - DB schema (MySQL)
-- Run this file to rebuild the database structure.

CREATE DATABASE IF NOT EXISTS meditative_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE meditative_db;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB;

-- INTERVALS (belongs to a user)
CREATE TABLE IF NOT EXISTS intervals (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_intervals_user_id (user_id),
  KEY idx_intervals_dates (start_date, end_date),
  CONSTRAINT fk_intervals_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_intervals_dates
    CHECK (end_date >= start_date)
) ENGINE=InnoDB;

-- OBJECTIVES (simple entity, later linked to intervals)
CREATE TABLE IF NOT EXISTS objectives (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- INTERVAL <-> OBJECTIVE association (many-to-many)
CREATE TABLE IF NOT EXISTS interval_objectives (
  interval_id BIGINT UNSIGNED NOT NULL,
  objective_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (interval_id, objective_id),
  KEY idx_io_objective_id (objective_id),
  CONSTRAINT fk_io_interval
    FOREIGN KEY (interval_id) REFERENCES intervals(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_io_objective
    FOREIGN KEY (objective_id) REFERENCES objectives(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;
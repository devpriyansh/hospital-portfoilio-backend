/**
 * NovaCare — Direct Table Creation Script
 * Runs outside of Sequelize CLI (which struggles with ES modules).
 * Creates all hospital tables if they don't exist yet, then exits.
 *
 * Usage: node create_tables.js
 */

import dotenv from 'dotenv'
import fs from 'fs'
import { Sequelize } from 'sequelize'

if (fs.existsSync('.env')) {
  dotenv.config()
}

const sequelize = new Sequelize(
  process.env.DB_NAME || 'neondb',
  process.env.DB_USERNAME,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres',
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false }
    },
    logging: false
  }
)

const sql = `
-- Services
CREATE TABLE IF NOT EXISTS services (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  icon_name VARCHAR(50),
  description TEXT,
  image_url VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Doctors
CREATE TABLE IF NOT EXISTS doctors (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  specialty VARCHAR(100) NOT NULL,
  service_id BIGINT REFERENCES services(id) ON UPDATE CASCADE ON DELETE SET NULL,
  photo_url VARCHAR(500),
  years_of_experience INTEGER NOT NULL DEFAULT 0,
  rating FLOAT NOT NULL DEFAULT 4.5,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  bio TEXT,
  education VARCHAR(300),
  languages VARCHAR[] NOT NULL DEFAULT ARRAY['English'],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Doctor Schedules
CREATE TABLE IF NOT EXISTS doctor_schedules (
  id BIGSERIAL PRIMARY KEY,
  doctor_id BIGINT NOT NULL REFERENCES doctors(id) ON UPDATE CASCADE ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  slots VARCHAR[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Conditions (diseases/illnesses)
CREATE TABLE IF NOT EXISTS conditions (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  service_id BIGINT REFERENCES services(id) ON UPDATE CASCADE ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id BIGSERIAL PRIMARY KEY,
  booking_id VARCHAR(30) NOT NULL UNIQUE,
  patient_name VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(255) NOT NULL,
  dob DATE,
  reason TEXT,
  doctor_id BIGINT NOT NULL REFERENCES doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  appointment_date DATE NOT NULL,
  appointment_time VARCHAR(15) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT appointments_doctor_date_time_unique UNIQUE (doctor_id, appointment_date, appointment_time)
);

-- Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id BIGSERIAL PRIMARY KEY,
  patient_name VARCHAR(150) NOT NULL,
  city VARCHAR(100),
  quote TEXT NOT NULL,
  avatar_url VARCHAR(500),
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Site Config (key/value JSON store)
CREATE TABLE IF NOT EXISTS site_configs (
  id BIGSERIAL PRIMARY KEY,
  key VARCHAR(100) NOT NULL UNIQUE,
  value JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`

async function createTables () {
  console.log('\n🏗️   NovaCare — Creating Tables...\n')
  try {
    await sequelize.authenticate()
    console.log('✅  Connected to Neon PostgreSQL\n')
    await sequelize.query(sql)
    console.log('✅  All tables created (or already exist).\n')
    console.log('👉  Next step: node seed.js\n')
  } catch (error) {
    console.error('❌  Table creation failed:', error.message)
    console.error(error)
    process.exit(1)
  } finally {
    await sequelize.close()
  }
}

createTables()

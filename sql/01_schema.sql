-- Gym/Fitness Center schema (PostgreSQL)
-- Includes keys, relationships, and realistic constraints.

DROP TABLE IF EXISTS class_enrollments CASCADE;
DROP TABLE IF EXISTS class_schedule CASCADE;
DROP TABLE IF EXISTS member_memberships CASCADE;
DROP TABLE IF EXISTS classes CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS trainers CASCADE;
DROP TABLE IF EXISTS members CASCADE;

CREATE TABLE members (
  member_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(15) UNIQUE,
  gender VARCHAR(10) CHECK (gender IN ('Male','Female','Other')),
  date_of_birth DATE,
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  CONSTRAINT member_dob_reasonable CHECK (date_of_birth IS NULL OR date_of_birth <= CURRENT_DATE)
);

CREATE TABLE trainers (
  trainer_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  specialization VARCHAR(100),
  email VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE memberships (
  membership_id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  duration_months INT NOT NULL CHECK (duration_months > 0),
  price DECIMAL(8,2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE member_memberships (
  member_membership_id SERIAL PRIMARY KEY,
  member_id INT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
  membership_id INT NOT NULL REFERENCES memberships(membership_id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','cancelled')),
  CONSTRAINT membership_dates_valid CHECK (end_date >= start_date)
);

CREATE INDEX idx_member_memberships_member_id ON member_memberships(member_id);
CREATE INDEX idx_member_memberships_status ON member_memberships(status);

CREATE TABLE classes (
  class_id SERIAL PRIMARY KEY,
  class_name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  capacity INT NOT NULL CHECK (capacity > 0)
);

CREATE TABLE class_schedule (
  schedule_id SERIAL PRIMARY KEY,
  class_id INT NOT NULL REFERENCES classes(class_id) ON DELETE CASCADE,
  trainer_id INT NOT NULL REFERENCES trainers(trainer_id) ON DELETE RESTRICT,
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  CONSTRAINT schedule_times_valid CHECK (end_time > start_time),
  CONSTRAINT schedule_unique UNIQUE (class_id, trainer_id, schedule_date, start_time)
);

CREATE INDEX idx_class_schedule_date ON class_schedule(schedule_date);
CREATE INDEX idx_class_schedule_trainer ON class_schedule(trainer_id);

CREATE TABLE class_enrollments (
  enrollment_id SERIAL PRIMARY KEY,
  schedule_id INT NOT NULL REFERENCES class_schedule(schedule_id) ON DELETE CASCADE,
  member_id INT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
  enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  CONSTRAINT enroll_unique UNIQUE (schedule_id, member_id)
);

CREATE INDEX idx_class_enrollments_member ON class_enrollments(member_id);
CREATE INDEX idx_class_enrollments_schedule ON class_enrollments(schedule_id);


--SELECT table_name
--FROM information_schema.tables
--WHERE table_schema = 'public'
--ORDER BY table_name;
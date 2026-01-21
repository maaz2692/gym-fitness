-- 15 example queries (Step 2 requirement)

-- 1) Basic SELECT with filtering and sorting
SELECT member_id, first_name, last_name, join_date
FROM members
WHERE gender = 'Male'
ORDER BY join_date DESC;

-- 2) Basic SELECT with pattern search
SELECT member_id, first_name, last_name, email
FROM members
WHERE email ILIKE '%gym.com%'
ORDER BY last_name ASC;

-- 3) INNER JOIN: member -> memberships (active only)
SELECT
  m.member_id,
  m.first_name,
  m.last_name,
  ms.name AS membership_name,
  mm.start_date,
  mm.end_date
FROM member_memberships mm
JOIN members m ON m.member_id = mm.member_id
JOIN memberships ms ON ms.membership_id = mm.membership_id
WHERE mm.status = 'active'
ORDER BY m.member_id;

-- 4) LEFT JOIN: all members + (maybe) their current membership
SELECT
  m.member_id,
  m.first_name,
  m.last_name,
  mm.status,
  ms.name AS membership_name
FROM members m
LEFT JOIN member_memberships mm
  ON mm.member_id = m.member_id
 AND CURRENT_DATE BETWEEN mm.start_date AND mm.end_date
LEFT JOIN memberships ms ON ms.membership_id = mm.membership_id
ORDER BY m.member_id;

-- 5) Aggregation COUNT: how many members per gender
SELECT gender, COUNT(*)::int AS members
FROM members
GROUP BY gender
ORDER BY members DESC;

-- 6) Aggregation AVG: average membership price
SELECT AVG(price)::numeric(10,2) AS avg_membership_price
FROM memberships;

-- 7) GROUP BY + SUM: revenue per membership type (active)
SELECT
  ms.name,
  COUNT(mm.member_membership_id)::int AS sold_count,
  SUM(ms.price)::numeric(10,2) AS revenue
FROM memberships ms
JOIN member_memberships mm ON mm.membership_id = ms.membership_id
WHERE mm.status = 'active'
GROUP BY ms.name
ORDER BY revenue DESC;

-- 8) Multi-table JOIN: schedule with trainer and class
SELECT
  cs.schedule_id,
  cs.schedule_date,
  cs.start_time,
  cs.end_time,
  c.class_name,
  t.first_name || ' ' || t.last_name AS trainer
FROM class_schedule cs
JOIN classes c ON c.class_id = cs.class_id
JOIN trainers t ON t.trainer_id = cs.trainer_id
ORDER BY cs.schedule_date, cs.start_time;

-- 9) Attendance per scheduled session (COUNT + GROUP BY)
SELECT
  cs.schedule_id,
  c.class_name,
  cs.schedule_date,
  COUNT(ce.enrollment_id)::int AS enrolled
FROM class_schedule cs
JOIN classes c ON c.class_id = cs.class_id
LEFT JOIN class_enrollments ce ON ce.schedule_id = cs.schedule_id
GROUP BY cs.schedule_id, c.class_name, cs.schedule_date
ORDER BY enrolled DESC;

-- 10) HAVING: sessions that have at least 2 enrollments
SELECT
  cs.schedule_id,
  c.class_name,
  cs.schedule_date,
  COUNT(ce.enrollment_id)::int AS enrolled
FROM class_schedule cs
JOIN classes c ON c.class_id = cs.class_id
LEFT JOIN class_enrollments ce ON ce.schedule_id = cs.schedule_id
GROUP BY cs.schedule_id, c.class_name, cs.schedule_date
HAVING COUNT(ce.enrollment_id) >= 2
ORDER BY enrolled DESC;

-- 11) Most popular class overall (by total enrollments)
SELECT
  c.class_name,
  COUNT(ce.enrollment_id)::int AS total_enrollments
FROM classes c
JOIN class_schedule cs ON cs.class_id = c.class_id
LEFT JOIN class_enrollments ce ON ce.schedule_id = cs.schedule_id
GROUP BY c.class_id
ORDER BY total_enrollments DESC
LIMIT 1;

-- 12) Trainer workload: number of sessions taught
SELECT
  t.trainer_id,
  t.first_name,
  t.last_name,
  COUNT(cs.schedule_id)::int AS sessions
FROM trainers t
LEFT JOIN class_schedule cs ON cs.trainer_id = t.trainer_id
GROUP BY t.trainer_id
ORDER BY sessions DESC;

-- 13) Members enrolled in a specific class name (e.g., Yoga)
SELECT
  m.member_id,
  m.first_name,
  m.last_name,
  c.class_name,
  cs.schedule_date
FROM class_enrollments ce
JOIN members m ON m.member_id = ce.member_id
JOIN class_schedule cs ON cs.schedule_id = ce.schedule_id
JOIN classes c ON c.class_id = cs.class_id
WHERE c.class_name = 'Yoga'
ORDER BY cs.schedule_date, m.last_name;

-- 14) Members who never enrolled in any class
SELECT m.member_id, m.first_name, m.last_name
FROM members m
LEFT JOIN class_enrollments ce ON ce.member_id = m.member_id
WHERE ce.enrollment_id IS NULL
ORDER BY m.member_id;

-- 15) Find schedule sessions with remaining capacity (spots_left)
SELECT
  cs.schedule_id,
  c.class_name,
  cs.schedule_date,
  c.capacity,
  COUNT(ce.enrollment_id)::int AS enrolled,
  (c.capacity - COUNT(ce.enrollment_id))::int AS spots_left
FROM class_schedule cs
JOIN classes c ON c.class_id = cs.class_id
LEFT JOIN class_enrollments ce ON ce.schedule_id = cs.schedule_id
GROUP BY cs.schedule_id, c.class_id
ORDER BY spots_left DESC;

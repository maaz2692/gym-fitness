const { pool } = require('../db/pool');

async function activeMembers(req, res) {
  const activeOn = req.query.active_on || new Date().toISOString().slice(0, 10);
  const { rows } = await pool.query(
    `SELECT
       m.member_id,
       m.first_name,
       m.last_name,
       m.email,
       mm.start_date,
       mm.end_date,
       mm.status,
       ms.name AS membership_name,
       ms.price
     FROM member_memberships mm
     JOIN members m ON m.member_id = mm.member_id
     JOIN memberships ms ON ms.membership_id = mm.membership_id
     WHERE $1::date BETWEEN mm.start_date AND mm.end_date
       AND mm.status = 'active'
     ORDER BY m.member_id`,
    [activeOn]
  );
  res.json({ active_on: activeOn, total: rows.length, data: rows });
}

async function classAttendance(req, res) {
  const dateFrom = req.query.date_from || '1900-01-01';
  const dateTo = req.query.date_to || '2999-12-31';

  const { rows } = await pool.query(
    `SELECT
       cs.schedule_id,
       cs.schedule_date,
       cs.start_time,
       cs.end_time,
       c.class_name,
       c.capacity,
       t.first_name AS trainer_first_name,
       t.last_name AS trainer_last_name,
       COUNT(ce.enrollment_id)::int AS enrolled_count,
       (c.capacity - COUNT(ce.enrollment_id))::int AS spots_left
     FROM class_schedule cs
     JOIN classes c ON c.class_id = cs.class_id
     JOIN trainers t ON t.trainer_id = cs.trainer_id
     LEFT JOIN class_enrollments ce ON ce.schedule_id = cs.schedule_id
     WHERE cs.schedule_date BETWEEN $1::date AND $2::date
     GROUP BY cs.schedule_id, c.class_id, t.trainer_id
     ORDER BY cs.schedule_date, cs.start_time`,
    [dateFrom, dateTo]
  );

  res.json({ date_from: dateFrom, date_to: dateTo, total: rows.length, data: rows });
}

async function membershipRevenue(req, res) {
  const status = req.query.status || 'active';
  const { rows } = await pool.query(
    `SELECT
       ms.membership_id,
       ms.name,
       ms.duration_months,
       ms.price,
       COUNT(mm.member_membership_id)::int AS sold_count,
       SUM(ms.price)::numeric(10,2) AS revenue
     FROM memberships ms
     JOIN member_memberships mm ON mm.membership_id = ms.membership_id
     WHERE mm.status = $1
     GROUP BY ms.membership_id
     ORDER BY revenue DESC`,
    [status]
  );

  res.json({ status, total: rows.length, data: rows });
}

async function trainerLoad(req, res) {
  const dateFrom = req.query.date_from || '1900-01-01';
  const dateTo = req.query.date_to || '2999-12-31';

  const { rows } = await pool.query(
    `SELECT
       t.trainer_id,
       t.first_name,
       t.last_name,
       t.specialization,
       COUNT(cs.schedule_id)::int AS sessions
     FROM trainers t
     LEFT JOIN class_schedule cs
       ON cs.trainer_id = t.trainer_id
      AND cs.schedule_date BETWEEN $1::date AND $2::date
     GROUP BY t.trainer_id
     ORDER BY sessions DESC, t.trainer_id`,
    [dateFrom, dateTo]
  );

  res.json({ date_from: dateFrom, date_to: dateTo, total: rows.length, data: rows });
}

module.exports = {
  activeMembers,
  classAttendance,
  membershipRevenue,
  trainerLoad,
};

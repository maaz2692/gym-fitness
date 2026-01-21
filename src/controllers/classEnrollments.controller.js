const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['enrollment_id', 'enrollment_date', 'schedule_id', 'member_id'];

async function listEnrollments(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'enrollment_date');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.schedule_id) {
    where.push(`ce.schedule_id = $${idx++}`);
    values.push(Number(req.query.schedule_id));
  }
  if (req.query.member_id) {
    where.push(`ce.member_id = $${idx++}`);
    values.push(Number(req.query.member_id));
  }
  if (req.query.date_from) {
    where.push(`ce.enrollment_date >= $${idx++}`);
    values.push(req.query.date_from);
  }
  if (req.query.date_to) {
    where.push(`ce.enrollment_date <= $${idx++}`);
    values.push(req.query.date_to);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*)::int AS total FROM class_enrollments ce ${whereSql}`;

  const dataSql = `
    SELECT
      ce.*,
      m.first_name AS member_first_name,
      m.last_name AS member_last_name,
      m.email AS member_email,
      cs.schedule_date,
      cs.start_time,
      cs.end_time,
      c.class_name
    FROM class_enrollments ce
    JOIN members m ON m.member_id = ce.member_id
    JOIN class_schedule cs ON cs.schedule_id = ce.schedule_id
    JOIN classes c ON c.class_id = cs.class_id
    ${whereSql}
    ORDER BY ce.${sortColumn} ${order}
    OFFSET $${idx} LIMIT $${idx + 1}
  `;

  const countRes = await pool.query(countSql, values);
  const dataRes = await pool.query(dataSql, [...values, offset, limit]);

  res.json({ page, pageSize, total: countRes.rows[0].total, data: dataRes.rows });
}

async function getEnrollment(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query(
    `SELECT ce.*, m.first_name AS member_first_name, m.last_name AS member_last_name,
            cs.schedule_date, cs.start_time, cs.end_time, c.class_name
     FROM class_enrollments ce
     JOIN members m ON m.member_id = ce.member_id
     JOIN class_schedule cs ON cs.schedule_id = ce.schedule_id
     JOIN classes c ON c.class_id = cs.class_id
     WHERE ce.enrollment_id = $1`,
    [id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Enrollment not found' });
  res.json(rows[0]);
}

async function createEnrollment(req, res) {
  const e = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock schedule row to avoid overselling capacity.
    const scheduleRes = await client.query(
      `SELECT cs.schedule_id, c.capacity
       FROM class_schedule cs
       JOIN classes c ON c.class_id = cs.class_id
       WHERE cs.schedule_id = $1
       FOR UPDATE`,
      [e.schedule_id]
    );

    if (!scheduleRes.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'ValidationError', message: 'Invalid schedule_id' });
    }

    const { capacity } = scheduleRes.rows[0];
    const countRes = await client.query(
      'SELECT COUNT(*)::int AS enrolled_count FROM class_enrollments WHERE schedule_id = $1',
      [e.schedule_id]
    );

    if (countRes.rows[0].enrolled_count >= capacity) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'CapacityFull', message: 'Class is full' });
    }

    const enrollmentDate = e.enrollment_date || new Date().toISOString().slice(0, 10);
    const insertRes = await client.query(
      `INSERT INTO class_enrollments (schedule_id, member_id, enrollment_date)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [e.schedule_id, e.member_id, enrollmentDate]
    );

    await client.query('COMMIT');
    res.status(201).json(insertRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function patchEnrollment(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['schedule_id','member_id','enrollment_date'];
  const set = [];
  const values = [];
  let idx = 1;

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      set.push(`${key} = $${idx++}`);
      values.push(fields[key]);
    }
  }
  if (set.length === 0) return res.status(400).json({ error: 'ValidationError', message: 'No fields to update' });

  values.push(id);
  const { rows } = await pool.query(
    `UPDATE class_enrollments SET ${set.join(', ')} WHERE enrollment_id = $${idx} RETURNING *`,
    values
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Enrollment not found' });
  res.json(rows[0]);
}

async function deleteEnrollment(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM class_enrollments WHERE enrollment_id = $1 RETURNING enrollment_id', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Enrollment not found' });
  res.json({ deleted: true, enrollment_id: rows[0].enrollment_id });
}

module.exports = {
  listEnrollments,
  getEnrollment,
  createEnrollment,
  patchEnrollment,
  deleteEnrollment,
};

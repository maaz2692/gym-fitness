const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['schedule_id', 'schedule_date', 'start_time', 'end_time', 'class_id', 'trainer_id'];

async function listSchedule(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'schedule_date');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.class_id) {
    where.push(`cs.class_id = $${idx++}`);
    values.push(Number(req.query.class_id));
  }
  if (req.query.trainer_id) {
    where.push(`cs.trainer_id = $${idx++}`);
    values.push(Number(req.query.trainer_id));
  }
  if (req.query.date_from) {
    where.push(`cs.schedule_date >= $${idx++}`);
    values.push(req.query.date_from);
  }
  if (req.query.date_to) {
    where.push(`cs.schedule_date <= $${idx++}`);
    values.push(req.query.date_to);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*)::int AS total FROM class_schedule cs ${whereSql}`;

  const dataSql = `
    SELECT
      cs.*,
      c.class_name,
      c.capacity,
      t.first_name AS trainer_first_name,
      t.last_name AS trainer_last_name,
      t.specialization,
      COALESCE(e.enrolled_count, 0) AS enrolled_count,
      (c.capacity - COALESCE(e.enrolled_count, 0)) AS spots_left
    FROM class_schedule cs
    JOIN classes c ON c.class_id = cs.class_id
    JOIN trainers t ON t.trainer_id = cs.trainer_id
    LEFT JOIN (
      SELECT schedule_id, COUNT(*)::int AS enrolled_count
      FROM class_enrollments
      GROUP BY schedule_id
    ) e ON e.schedule_id = cs.schedule_id
    ${whereSql}
    ORDER BY cs.${sortColumn} ${order}
    OFFSET $${idx} LIMIT $${idx + 1}
  `;

  const countRes = await pool.query(countSql, values);
  const dataRes = await pool.query(dataSql, [...values, offset, limit]);

  res.json({ page, pageSize, total: countRes.rows[0].total, data: dataRes.rows });
}

async function getScheduleItem(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query(
    `
    SELECT
      cs.*,
      c.class_name,
      c.capacity,
      t.first_name AS trainer_first_name,
      t.last_name AS trainer_last_name,
      COALESCE(e.enrolled_count, 0) AS enrolled_count,
      (c.capacity - COALESCE(e.enrolled_count, 0)) AS spots_left
    FROM class_schedule cs
    JOIN classes c ON c.class_id = cs.class_id
    JOIN trainers t ON t.trainer_id = cs.trainer_id
    LEFT JOIN (
      SELECT schedule_id, COUNT(*)::int AS enrolled_count
      FROM class_enrollments
      GROUP BY schedule_id
    ) e ON e.schedule_id = cs.schedule_id
    WHERE cs.schedule_id = $1
    `,
    [id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Schedule item not found' });
  res.json(rows[0]);
}

async function createScheduleItem(req, res) {
  const cs = req.body;
  const { rows } = await pool.query(
    `INSERT INTO class_schedule (class_id, trainer_id, schedule_date, start_time, end_time)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [cs.class_id, cs.trainer_id, cs.schedule_date, cs.start_time, cs.end_time]
  );
  res.status(201).json(rows[0]);
}

async function patchScheduleItem(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['class_id','trainer_id','schedule_date','start_time','end_time'];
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
    `UPDATE class_schedule SET ${set.join(', ')} WHERE schedule_id = $${idx} RETURNING *`,
    values
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Schedule item not found' });
  res.json(rows[0]);
}

async function deleteScheduleItem(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM class_schedule WHERE schedule_id = $1 RETURNING schedule_id', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Schedule item not found' });
  res.json({ deleted: true, schedule_id: rows[0].schedule_id });
}

module.exports = {
  listSchedule,
  getScheduleItem,
  createScheduleItem,
  patchScheduleItem,
  deleteScheduleItem,
};

const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['class_id', 'class_name', 'capacity'];

async function listClasses(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'class_id');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.search) {
    where.push(`(class_name ILIKE $${idx} OR description ILIKE $${idx})`);
    values.push(`%${req.query.search}%`);
    idx++;
  }
  if (req.query.min_capacity) {
    where.push(`capacity >= $${idx++}`);
    values.push(Number(req.query.min_capacity));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM classes ${whereSql}`, values);
  const dataRes = await pool.query(
    `SELECT * FROM classes ${whereSql} ORDER BY ${sortColumn} ${order} OFFSET $${idx} LIMIT $${idx + 1}`,
    [...values, offset, limit]
  );

  res.json({ page, pageSize, total: countRes.rows[0].total, data: dataRes.rows });
}

async function getClass(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('SELECT * FROM classes WHERE class_id = $1', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Class not found' });
  res.json(rows[0]);
}

async function createClass(req, res) {
  const c = req.body;
  const { rows } = await pool.query(
    `INSERT INTO classes (class_name, description, capacity)
     VALUES ($1,$2,$3)
     RETURNING *`,
    [c.class_name, c.description || null, c.capacity]
  );
  res.status(201).json(rows[0]);
}

async function patchClass(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['class_name','description','capacity'];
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
    `UPDATE classes SET ${set.join(', ')} WHERE class_id = $${idx} RETURNING *`,
    values
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Class not found' });
  res.json(rows[0]);
}

async function deleteClass(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM classes WHERE class_id = $1 RETURNING class_id', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Class not found' });
  res.json({ deleted: true, class_id: rows[0].class_id });
}

module.exports = {
  listClasses,
  getClass,
  createClass,
  patchClass,
  deleteClass,
};

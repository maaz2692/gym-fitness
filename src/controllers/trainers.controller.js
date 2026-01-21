const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['trainer_id', 'first_name', 'last_name', 'specialization', 'email'];

async function listTrainers(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'trainer_id');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.specialization) {
    where.push(`specialization ILIKE $${idx++}`);
    values.push(`%${req.query.specialization}%`);
  }

  if (req.query.search) {
    where.push(`(first_name ILIKE $${idx} OR last_name ILIKE $${idx} OR email ILIKE $${idx})`);
    values.push(`%${req.query.search}%`);
    idx++;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*)::int AS total FROM trainers ${whereSql}`;
  const dataSql = `
    SELECT *
    FROM trainers
    ${whereSql}
    ORDER BY ${sortColumn} ${order}
    OFFSET $${idx} LIMIT $${idx + 1}
  `;

  const countRes = await pool.query(countSql, values);
  const dataRes = await pool.query(dataSql, [...values, offset, limit]);

  res.json({ page, pageSize, total: countRes.rows[0].total, data: dataRes.rows });
}

async function getTrainer(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('SELECT * FROM trainers WHERE trainer_id = $1', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Trainer not found' });
  res.json(rows[0]);
}

async function createTrainer(req, res) {
  const t = req.body;
  const { rows } = await pool.query(
    `INSERT INTO trainers (first_name, last_name, specialization, email)
     VALUES ($1,$2,$3,$4)
     RETURNING *`,
    [t.first_name, t.last_name, t.specialization || null, t.email]
  );
  res.status(201).json(rows[0]);
}

async function patchTrainer(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['first_name','last_name','specialization','email'];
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
  const sql = `UPDATE trainers SET ${set.join(', ')} WHERE trainer_id = $${idx} RETURNING *`;
  const { rows } = await pool.query(sql, values);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Trainer not found' });
  res.json(rows[0]);
}

async function deleteTrainer(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM trainers WHERE trainer_id = $1 RETURNING trainer_id', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Trainer not found' });
  res.json({ deleted: true, trainer_id: rows[0].trainer_id });
}

module.exports = {
  listTrainers,
  getTrainer,
  createTrainer,
  patchTrainer,
  deleteTrainer,
};

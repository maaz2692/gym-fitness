const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['membership_id', 'name', 'duration_months', 'price'];

async function listMemberships(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'membership_id');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.min_price) {
    where.push(`price >= $${idx++}`);
    values.push(Number(req.query.min_price));
  }
  if (req.query.max_price) {
    where.push(`price <= $${idx++}`);
    values.push(Number(req.query.max_price));
  }
  if (req.query.duration_months) {
    where.push(`duration_months = $${idx++}`);
    values.push(Number(req.query.duration_months));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*)::int AS total FROM memberships ${whereSql}`;
  const dataSql = `
    SELECT *
    FROM memberships
    ${whereSql}
    ORDER BY ${sortColumn} ${order}
    OFFSET $${idx} LIMIT $${idx + 1}
  `;

  const countRes = await pool.query(countSql, values);
  const dataRes = await pool.query(dataSql, [...values, offset, limit]);

  res.json({ page, pageSize, total: countRes.rows[0].total, data: dataRes.rows });
}

async function getMembership(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('SELECT * FROM memberships WHERE membership_id = $1', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Membership not found' });
  res.json(rows[0]);
}

async function createMembership(req, res) {
  const m = req.body;
  const { rows } = await pool.query(
    `INSERT INTO memberships (name, duration_months, price)
     VALUES ($1,$2,$3)
     RETURNING *`,
    [m.name, m.duration_months, m.price]
  );
  res.status(201).json(rows[0]);
}

async function patchMembership(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['name','duration_months','price'];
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
  const sql = `UPDATE memberships SET ${set.join(', ')} WHERE membership_id = $${idx} RETURNING *`;
  const { rows } = await pool.query(sql, values);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Membership not found' });
  res.json(rows[0]);
}

async function deleteMembership(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM memberships WHERE membership_id = $1 RETURNING membership_id', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Membership not found' });
  res.json({ deleted: true, membership_id: rows[0].membership_id });
}

module.exports = {
  listMemberships,
  getMembership,
  createMembership,
  patchMembership,
  deleteMembership,
};

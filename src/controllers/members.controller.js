const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['member_id', 'first_name', 'last_name', 'email', 'join_date', 'date_of_birth'];

async function listMembers(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'member_id');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.gender) {
    where.push(`gender = $${idx++}`);
    values.push(req.query.gender);
  }

  if (req.query.search) {
    where.push(`(first_name ILIKE $${idx} OR last_name ILIKE $${idx} OR email ILIKE $${idx})`);
    values.push(`%${req.query.search}%`);
    idx++;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*)::int AS total FROM members ${whereSql}`;
  const dataSql = `
    SELECT *
    FROM members
    ${whereSql}
    ORDER BY ${sortColumn} ${order}
    OFFSET $${idx} LIMIT $${idx + 1}
  `;

  const countRes = await pool.query(countSql, values);
  const dataRes = await pool.query(dataSql, [...values, offset, limit]);
  console.log(dataRes.rows)

  res.json({
    page,
    pageSize,
    total: countRes.rows[0].total,
    data: dataRes.rows,
  });
}

async function getMember(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('SELECT * FROM members WHERE member_id = $1', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Member not found' });
  res.json(rows[0]);
}

async function createMember(req, res) {
  const m = req.body;
  const { rows } = await pool.query(
    `INSERT INTO members (first_name, last_name, email, phone, gender, date_of_birth, join_date)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [m.first_name, m.last_name, m.email, m.phone || null, m.gender || null, m.date_of_birth || null, m.join_date || null]
  );
  res.status(201).json(rows[0]);
}

async function createMembersBatch(req, res) {
  if (!Array.isArray(req.body) || req.body.length === 0) {
    return res.status(400).json({ error: 'ValidationError', message: 'Body must be a non-empty array' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const inserted = [];
    for (const m of req.body) {
      const { rows } = await client.query(
        `INSERT INTO members (first_name, last_name, email, phone, gender, date_of_birth, join_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         RETURNING *`,
        [m.first_name, m.last_name, m.email, m.phone || null, m.gender || null, m.date_of_birth || null, m.join_date || null]
      );
      inserted.push(rows[0]);
    }

    await client.query('COMMIT');
    res.status(201).json({ count: inserted.length, data: inserted });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function patchMember(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['first_name','last_name','email','phone','gender','date_of_birth','join_date'];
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
  const sql = `UPDATE members SET ${set.join(', ')} WHERE member_id = $${idx} RETURNING *`;
  const { rows } = await pool.query(sql, values);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Member not found' });
  res.json(rows[0]);
}

async function deleteMember(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM members WHERE member_id = $1 RETURNING member_id', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Member not found' });
  res.json({ deleted: true, member_id: rows[0].member_id });
}

module.exports = {
  listMembers,
  getMember,
  createMember,
  createMembersBatch,
  patchMember,
  deleteMember,
};

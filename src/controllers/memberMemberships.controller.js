const { pool } = require('../db/pool');
const { parsePagination } = require('../utils/pagination');
const { parseSort } = require('../utils/sort');

const ALLOWED_SORT = ['member_membership_id', 'start_date', 'end_date', 'status', 'member_id', 'membership_id'];

async function listMemberMemberships(req, res) {
  const { page, pageSize, offset, limit } = parsePagination(req.query);
  const { sortColumn, order } = parseSort(req.query, ALLOWED_SORT, 'member_membership_id');

  const where = [];
  const values = [];
  let idx = 1;

  if (req.query.member_id) {
    where.push(`mm.member_id = $${idx++}`);
    values.push(Number(req.query.member_id));
  }
  if (req.query.membership_id) {
    where.push(`mm.membership_id = $${idx++}`);
    values.push(Number(req.query.membership_id));
  }
  if (req.query.status) {
    where.push(`mm.status = $${idx++}`);
    values.push(req.query.status);
  }
  if (req.query.active_on) {
    // active_on = a date that must be between start/end inclusive
    where.push(`$${idx}::date BETWEEN mm.start_date AND mm.end_date`);
    values.push(req.query.active_on);
    idx++;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM member_memberships mm
    ${whereSql}
  `;

  const dataSql = `
    SELECT
      mm.*,
      m.first_name AS member_first_name,
      m.last_name AS member_last_name,
      m.email AS member_email,
      ms.name AS membership_name,
      ms.duration_months,
      ms.price
    FROM member_memberships mm
    JOIN members m ON m.member_id = mm.member_id
    JOIN memberships ms ON ms.membership_id = mm.membership_id
    ${whereSql}
    ORDER BY mm.${sortColumn} ${order}
    OFFSET $${idx} LIMIT $${idx + 1}
  `;

  const countRes = await pool.query(countSql, values);
  const dataRes = await pool.query(dataSql, [...values, offset, limit]);

  res.json({ page, pageSize, total: countRes.rows[0].total, data: dataRes.rows });
}

async function getMemberMembership(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query(
    `SELECT mm.*, m.first_name AS member_first_name, m.last_name AS member_last_name, ms.name AS membership_name
     FROM member_memberships mm
     JOIN members m ON m.member_id = mm.member_id
     JOIN memberships ms ON ms.membership_id = mm.membership_id
     WHERE mm.member_membership_id = $1`,
    [id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Member membership not found' });
  res.json(rows[0]);
}

async function createMemberMembership(req, res) {
  const mm = req.body;
  const { rows } = await pool.query(
    `INSERT INTO member_memberships (member_id, membership_id, start_date, end_date, status)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [mm.member_id, mm.membership_id, mm.start_date, mm.end_date, mm.status]
  );
  res.status(201).json(rows[0]);
}

async function patchMemberMembership(req, res) {
  const id = Number(req.params.id);
  const fields = req.body;

  const allowed = ['member_id','membership_id','start_date','end_date','status'];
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
  const sql = `UPDATE member_memberships SET ${set.join(', ')} WHERE member_membership_id = $${idx} RETURNING *`;
  const { rows } = await pool.query(sql, values);
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Member membership not found' });
  res.json(rows[0]);
}

async function deleteMemberMembership(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query(
    'DELETE FROM member_memberships WHERE member_membership_id = $1 RETURNING member_membership_id',
    [id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'NotFound', message: 'Member membership not found' });
  res.json({ deleted: true, member_membership_id: rows[0].member_membership_id });
}

module.exports = {
  listMemberMemberships,
  getMemberMembership,
  createMemberMembership,
  patchMemberMembership,
  deleteMemberMembership,
};

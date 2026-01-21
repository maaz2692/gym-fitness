const { Pool } = require('pg');

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

const pool = new Pool({
  host: required('PGHOST'),
  port: Number(process.env.PGPORT || 5432),
  user: required('PGUSER'),
  password: required('PGPASSWORD'),
  database: required('PGDATABASE'),
  max: Number(process.env.PGPOOL_MAX || 10),
  idleTimeoutMillis: 30000,
});

module.exports = { pool };

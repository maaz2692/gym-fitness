require('dotenv').config();

const { app } = require('./app');
const { pool } = require('./db/pool');

const PORT = process.env.PORT || 3000;

async function start() {
  // Verify DB connectivity on startup
  await pool.query('SELECT 1;');
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

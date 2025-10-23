const { Pool } = require("pg");

const pool = new Pool({
  user: "quantum",
  host: "localhost",
  database: "quantumdb",
  password: "quantum123",
  port: 5432,
});

module.exports = pool;

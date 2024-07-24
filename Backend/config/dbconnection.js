const mysql = require('mysql2');
require('dotenv').config();

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: process.env.WAIT_FOR_CONNECTIONS === 'true',
  connectionLimit: parseInt(process.env.CONNECTION_LIMIT, 10),
  queueLimit: parseInt(process.env.QUEUE_LIMIT, 10)
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to the database:', err.stack);
    return;
  }
  console.log('Connected to the database as id ' + connection.threadId);
  connection.release()
});

module.exports = pool;


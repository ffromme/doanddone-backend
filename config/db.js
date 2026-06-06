const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const query = (text, params) => {
  return pool.query(text, params);
};

const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('Database connected successfully!');
    
    const checkUsers = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'users'
      );
    `);
    
    const checkTasks = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'tasks'
      );
    `);
    
    if (checkUsers.rows[0].exists && checkTasks.rows[0].exists) {
      console.log('Tables "users" and "tasks" are ready');
    } else {
      console.warn('Tables not found! Please run the SQL script first.');
    }
    
    client.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
};

testConnection();

module.exports = { pool, query };
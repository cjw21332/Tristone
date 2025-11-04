import mysql from 'mysql2/promise';

// Create a connection pool
export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'tristone',
});

// Export a reusable query function
export async function query(sql: string, params?: any[]) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

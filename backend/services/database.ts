import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'tristone',
});

// ✅ Generic query helper
export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

// ✅ Function to ensure admin account exists
export async function ensureAdminUser() {
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', ['admin']);
    const existingUsers = rows as any[];

    if (existingUsers.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await pool.execute(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        ['admin', 'admin@example.com', hashedPassword]
      );
      console.log('✅ Admin user created successfully.');
    } else {
      console.log('ℹ️ Admin user already exists.');
    }
  } catch (err) {
    console.error('❌ Error ensuring admin user:', err);
  }
}

// ✅ Run once when the module loads
ensureAdminUser();

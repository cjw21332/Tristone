import bcrypt from 'bcryptjs';
import { query } from './database.ts';

interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  created_at: Date;
}

export const registerUser = async (username: string, email: string, password: string) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await query(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [username, email, hashedPassword]
  );

  return result[0];
};

export const loginUser = async (email: string, password: string) => {
  const rows = await query<User>(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );

  if (rows.length === 0) {
    throw new Error('User not found');
  }

  const user = rows[0];
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error('Invalid password');
  }

  // Exclude password from response
  const { password: _, ...userWithoutPassword } = user;

  return userWithoutPassword;
};

export const getUserById = async (id: number) => {
  const rows = await query<User>(
    'SELECT id, username, email, created_at FROM users WHERE id = ?',
    [id]
  );

  return rows[0] || null;
};

export const getUserByEmail = async (email: string) => {
  const rows = await query<User>(
    'SELECT id, username, email, created_at FROM users WHERE email = ?',
    [email]
  );

  return rows[0] || null;
};

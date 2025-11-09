import express, { Request, Response } from 'express';
import cors from 'cors';
import { pool } from './services/database.js';
import { loginUser } from './services/authService.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await loginUser(email, password);
    res.json({ success: true, user });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Login failed';
    res.status(401).json({ error: errorMessage });
  }
});

app.listen(PORT, async () => {
  try {
    await pool.query('SELECT 1');
    console.log(`✅ Database connected`);
  } catch (err) {
    console.error('❌ Database connection failed:', err);
  }

  console.log(`🚀 Server running on http://localhost:${PORT}`);
});


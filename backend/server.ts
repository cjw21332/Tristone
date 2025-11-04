import express, { type Request, type Response } from 'express';
import cors from 'cors';
import { pool } from './services/database.js';


const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.get('/test-db', async (req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ message: 'Database connected successfully' });
  } catch (error) {
    console.error('Database test failed:', error);
    res.status(500).json({ message: 'Database connection failed', error });
  }
});

app.listen(PORT, async () => {
  try {
    await pool.query('SELECT 1');
    console.log('✅ Database connected');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
  }

  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

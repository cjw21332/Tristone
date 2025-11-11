import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { pool } from './services/database.js';
import { loginUser } from './services/authService.js';
import { createProject, getUserProjects, updateProject, deleteProject } from './services/projectService.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// 🔹 Log all incoming requests (for debugging)
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.url} — Body:`, req.body);
  next();
});

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await loginUser(email, password);
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

app.post('/api/projects', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, userId, client, siteLocation, startDate, deadline } = req.body;
    if (!title || !userId) {
      res.status(400).json({ error: 'Title and userId are required' });
      return;
    }

    const result = await createProject(title, description || '', userId);
    res.json({ success: true, project: result });
  } catch (error) {
    next(error);
  }
});

app.get('/api/projects/:userId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const projects = await getUserProjects(parseInt(userId));
    res.json({ success: true, projects });
  } catch (error) {
    next(error);
  }
});

app.put('/api/projects/:projectId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { userId, status, title, description } = req.body;
    if (!userId) {
      res.status(400).json({ error: 'userId is required' });
      return;
    }

    const updated = await updateProject(parseInt(projectId), parseInt(userId), {
      status: status as any,
      title,
      description
    });

    res.json({ success: true, project: updated });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/projects/:projectId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.body;
    if (!userId) {
      res.status(400).json({ error: 'userId is required' });
      return;
    }

    await deleteProject(parseInt(projectId), parseInt(userId));
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// 🔹 Global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('🔥 Server Error:', err);
  const message = err instanceof Error ? err.message : 'Internal Server Error';
  res.status(500).json({ error: message });
});

// 🔹 Catch unhandled rejections and uncaught exceptions
process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err);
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

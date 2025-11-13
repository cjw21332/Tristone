import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { pool } from './services/database.ts';
import { loginUser } from './services/authService.ts';
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from './services/projectService.ts';

const app = express();
const PORT = 5000;

// ===============================
// GLOBAL MIDDLEWARES
// ===============================
app.use(cors());
app.use(express.json());

// 🪵 Log all incoming requests (for debugging)
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.url}`, req.body || '');
  next();
});

// ===============================
// HEALTH CHECK
// ===============================
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// ===============================
// AUTHENTICATION
// ===============================
app.post('/api/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    const user = await loginUser(email, password);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

// ===================================================
// ⚙️ PROJECT ROUTES (portfolio_projects)
// ===================================================

// 🔹 Create a new project
app.post('/api/projects', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, userId, client, siteLocation, startDate, deadline } = req.body;

    if (!title || !userId) {
      return res.status(400).json({ error: 'Title and userId are required' });
    }

    const project = await createProject({
      title,
      description,
      userId,
      client,
      siteLocation,
      startDate,
      deadline,
    });

    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
});

// 🔹 Get all projects for a user
app.get('/api/projects/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM portfolio_projects WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    res.json({ success: true, projects: rows });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch projects' });
  }
});

// 🔹 Get a single project (with progress + files)
app.get('/api/project/:projectId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;

    const [projectRows] = await pool.query('SELECT * FROM portfolio_projects WHERE id = ?', [
      projectId,
    ]);
    const [progressRows] = await pool.query(
      'SELECT * FROM project_progress WHERE project_id = ? ORDER BY entry_date DESC',
      [projectId]
    );
    const [fileRows] = await pool.query(
      'SELECT * FROM project_files WHERE project_id = ? ORDER BY uploaded_at DESC',
      [projectId]
    );

    const project = Array.isArray(projectRows) && projectRows.length > 0 ? projectRows[0] : null;
    res.json({ success: true, project, progress: progressRows, files: fileRows });
  } catch (err) {
    next(err);
  }
});

// 🔹 Update a project
app.put('/api/projects/:projectId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { userId, ...updates } = req.body;

    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const updated = await updateProject(Number(projectId), Number(userId), updates);
    res.json({ success: true, project: updated });
  } catch (err) {
    next(err);
  }
});

// 🔹 Delete a project
app.delete('/api/projects/:projectId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ error: 'userId is required' });

    await deleteProject(Number(projectId), Number(userId));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ===================================================
// 📈 PROJECT PROGRESS ROUTES
// ===================================================
app.post('/api/projects/:projectId/progress', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { entryDate, percentage, description, notes, photos } = req.body;

    const [result]: any = await pool.query(
      `
        INSERT INTO project_progress (project_id, entry_date, percentage, description, notes, photos)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [projectId, entryDate, percentage, description, notes, photos ? JSON.stringify(photos) : null]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

// ✅ Get progress entries for a specific project
app.get('/api/projects/:projectId/progress', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM project_progress WHERE project_id = ? ORDER BY entry_date DESC',
      [projectId]
    );
    res.json({ success: true, progress: rows });
  } catch (err) {
    console.error('Error fetching progress entries:', err);
    next(err);
  }
});
// ✅ Get a single progress entry by ID
app.get('/api/projects/progress/:entryId', async (req, res, next) => {
  try {
    const { entryId } = req.params;

    // Explicitly cast the result to RowDataPacket[]
    const [rows] = await pool.query<any[]>(
      'SELECT * FROM project_progress WHERE id = ?',
      [entryId]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Progress entry not found' });
    }

    const entry = rows[0];

    // Parse JSON photos if stored as string
    if (entry.photos) {
      try {
        entry.photos = JSON.parse(entry.photos);
      } catch {
        entry.photos = [];
      }
    }

    res.json({ success: true, entry });
  } catch (err) {
    console.error('Error fetching progress entry:', err);
    next(err);
  }
});




// ===================================================
// 📁 PROJECT FILE ROUTES
// ===================================================
app.post('/api/projects/:projectId/files', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { name, type, fileType, size, url, parentId } = req.body;

    const [result]: any = await pool.query(
      `
        INSERT INTO project_files (project_id, name, type, file_type, size, url, parent_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [projectId, name, type, fileType, size, url, parentId || null]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

app.get('/api/projects/:projectId/files', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM project_files WHERE project_id = ? ORDER BY uploaded_at DESC',
      [projectId]
    );
    res.json({ success: true, files: rows });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/files/:fileId', async (req, res, next) => {
  try {
    const { fileId } = req.params;
    await pool.query('DELETE FROM project_files WHERE id = ?', [fileId]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ===============================
// ERROR HANDLER
// ===============================
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('🔥 Server Error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, async () => {
  try {
    await pool.query('SELECT 1');
    console.log('✅ Database connected');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
  }
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

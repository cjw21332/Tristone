import { query } from './database.ts'; // ✅ use .js if you compile TS → JS in ESM mode

export interface Project {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  client?: string;
  site_location?: string;
  start_date?: string | null;
  deadline?: string | null;
  status: 'planned' | 'in_progress' | 'completed';
  created_at: Date;
  updated_at: Date;
}

interface CreateProjectInput {
  title: string;
  description?: string;
  userId: number;
  client?: string;
  siteLocation?: string;
  startDate?: string;
  deadline?: string;
}

// 🔹 CREATE a new project
export const createProject = async (data: CreateProjectInput): Promise<Project> => {
  const { title, description, userId, client, siteLocation, startDate, deadline } = data;

  const result: any = await query(
    `
      INSERT INTO portfolio_projects 
      (title, description, user_id, client, site_location, start_date, deadline)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [
      title,
      description || null,
      userId,
      client || null,
      siteLocation || null,
      startDate || null,
      deadline || null,
    ]
  );

  const insertId = result.insertId;
  const [rows]: any = await query('SELECT * FROM portfolio_projects WHERE id = ?', [insertId]);

  return Array.isArray(rows) ? rows[0] : rows;
};

// 🔹 GET all projects for a specific user
export const getUserProjects = async (userId: number): Promise<Project[]> => {
  const [rows]: any = await query(
    `
      SELECT * FROM portfolio_projects
      WHERE user_id = ?
      ORDER BY created_at DESC
    `,
    [userId]
  );

  return rows || [];
};

// 🔹 GET a single project by ID and user
export const getProjectById = async (
  projectId: number,
  userId: number
): Promise<Project | null> => {
  const [rows]: any = await query(
    'SELECT * FROM portfolio_projects WHERE id = ? AND user_id = ?',
    [projectId, userId]
  );

  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
};

// 🔹 UPDATE a project
export const updateProject = async (
  projectId: number,
  userId: number,
  updates: Partial<Project>
): Promise<Project | null> => {
  const allowedFields = [
    'title',
    'description',
    'status',
    'client',
    'site_location',
    'start_date',
    'deadline',
  ];

  const updateKeys = Object.keys(updates).filter((key) => allowedFields.includes(key));
  if (updateKeys.length === 0) throw new Error('No valid fields to update');

  const updateSQL = updateKeys.map((key) => `${key} = ?`).join(', ');
  const updateValues = updateKeys.map((key) => updates[key as keyof Project]);
  updateValues.push(projectId, userId);

  await query(
    `UPDATE portfolio_projects SET ${updateSQL} WHERE id = ? AND user_id = ?`,
    updateValues
  );

  return await getProjectById(projectId, userId);
};

// 🔹 DELETE a project
export const deleteProject = async (projectId: number, userId: number): Promise<void> => {
  await query('DELETE FROM portfolio_projects WHERE id = ? AND user_id = ?', [projectId, userId]);
};

import { query } from './database.js';

interface Project {
  id: number;
  title: string;
  description: string;
  status: 'planned' | 'in_progress' | 'completed';
  user_id: number;
  created_at: Date;
}

export const createProject = async (
  title: string,
  description: string,
  userId: number
) => {
  const result = await query(
    'INSERT INTO portfolio_projects (title, description, user_id) VALUES (?, ?, ?)',
    [title, description, userId]
  );

  return result;
};

export const getUserProjects = async (userId: number) => {
  const rows = await query(
    'SELECT * FROM portfolio_projects WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );

  return rows;
};

export const getProjectById = async (projectId: number, userId: number) => {
  const rows = await query(
    'SELECT * FROM portfolio_projects WHERE id = ? AND user_id = ?',
    [projectId, userId]
  ) as Project[];

  return rows[0] || null;
};

export const updateProject = async (
  projectId: number,
  userId: number,
  updates: Partial<Project>
) => {
  const allowedFields = ['title', 'description', 'status'];
  const updateFields = Object.keys(updates)
    .filter(key => allowedFields.includes(key))
    .map(key => `${key} = ?`);

  if (updateFields.length === 0) {
    throw new Error('No valid fields to update');
  }

  const values = Object.keys(updates)
    .filter(key => allowedFields.includes(key))
    .map(key => updates[key as keyof Project]);

  values.push(projectId, userId);

  await query(
    `UPDATE portfolio_projects SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`,
    values
  );

  return getProjectById(projectId, userId);
};

export const deleteProject = async (projectId: number, userId: number) => {
  await query(
    'DELETE FROM portfolio_projects WHERE id = ? AND user_id = ?',
    [projectId, userId]
  );
};
